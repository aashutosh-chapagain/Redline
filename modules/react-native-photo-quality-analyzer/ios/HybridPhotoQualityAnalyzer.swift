//
//  HybridPhotoQualityAnalyzer.swift
//  react-native-photo-quality-analyzer
//

import Foundation
import VisionCamera
import NitroModules

/// Scores the Y (luma) plane of camera Frames for brightness, blur and shake.
/// Downscales to ~160x120 and throttles to ~10fps per CLAUDE.md; calling
/// `analyze` more often than that just replays the last computed scores.
/// Returns raw scores only — the Too dark / Too bright / Blurry / Hold still /
/// Ready hint state machine lives in TypeScript (see ADR 005).
class HybridPhotoQualityAnalyzer: HybridPhotoQualityAnalyzerSpec {
  private let targetWidth = 160
  private let targetHeight = 120
  private let minAnalysisInterval: TimeInterval = 0.1

  // Weight given to each new reading. Sharpness and shake are noisy
  // frame-to-frame (continuous autofocus hunting, tiny scene/texture shifts)
  // even when the actual optical blur/motion hasn't changed — logged scores
  // on a real phone showed sharpness swinging from ~5 to ~4000 across a few
  // ~100ms reads of one unchanged, still, out-of-focus shot. Smoothing here
  // keeps the hint from flickering instead of needing an unreasonably
  // precise threshold.
  private let smoothingFactor = 0.3

  private var lastAnalysisTime: TimeInterval = 0
  private var lastResult = FrameQualityScores(brightness: 0, clippedFraction: 0, sharpness: 0, shake: 0)
  private var previousSample: [UInt8]?
  private var smoothedSharpness: Double?
  private var smoothedShake: Double?

  func analyze(frame: any HybridFrameSpec) throws -> FrameQualityScores {
    let now = Date().timeIntervalSinceReferenceDate
    guard now - lastAnalysisTime >= minAnalysisInterval else {
      return lastResult
    }
    lastAnalysisTime = now

    guard frame.isPlanar else {
      return lastResult
    }

    do {
      guard let yPlane = try frame.getPlanes().first, yPlane.isValid else {
        return lastResult
      }

      let width = Int(yPlane.width)
      let height = Int(yPlane.height)
      let bytesPerRow = Int(yPlane.bytesPerRow)
      guard width > 0, height > 0, bytesPerRow > 0 else {
        return lastResult
      }

      let bytes = try yPlane.getPixelBuffer().data

      let stepX = max(1, width / targetWidth)
      let stepY = max(1, height / targetHeight)
      let sampleWidth = (width + stepX - 1) / stepX
      let sampleHeight = (height + stepY - 1) / stepY

      var sample = [UInt8](repeating: 0, count: sampleWidth * sampleHeight)
      var sum = 0
      var clippedCount = 0

      var row = 0
      var y = 0
      while y < height {
        let rowOffset = y * bytesPerRow
        var col = 0
        var x = 0
        while x < width {
          let value = bytes[rowOffset + x]
          sample[row * sampleWidth + col] = value
          sum += Int(value)
          if value <= 10 || value >= 245 {
            clippedCount += 1
          }
          x += stepX
          col += 1
        }
        y += stepY
        row += 1
      }

      let sampleCount = sampleWidth * sampleHeight
      let brightness = Double(sum) / Double(sampleCount)
      let clippedFraction = Double(clippedCount) / Double(sampleCount)
      let rawSharpness = Self.laplacianVariance(sample, width: sampleWidth, height: sampleHeight)

      var rawShake: Double = 0
      if let previous = previousSample, previous.count == sample.count {
        var diffSum = 0
        for index in 0..<sample.count {
          diffSum += abs(Int(sample[index]) - Int(previous[index]))
        }
        rawShake = Double(diffSum) / Double(sample.count)
      }
      previousSample = sample

      let sharpness = Self.smooth(previous: smoothedSharpness, new: rawSharpness, factor: smoothingFactor)
      smoothedSharpness = sharpness
      let shake = Self.smooth(previous: smoothedShake, new: rawShake, factor: smoothingFactor)
      smoothedShake = shake

      let result = FrameQualityScores(
        brightness: brightness,
        clippedFraction: clippedFraction,
        sharpness: sharpness,
        shake: shake
      )
      lastResult = result
      return result
    } catch {
      // A transient Frame (e.g. already invalidated) just keeps the last
      // known-good scores rather than spamming the worklet with errors.
      return lastResult
    }
  }

  private static func smooth(previous: Double?, new: Double, factor: Double) -> Double {
    guard let previous = previous else { return new }
    return factor * new + (1 - factor) * previous
  }

  private static func laplacianVariance(_ sample: [UInt8], width: Int, height: Int) -> Double {
    guard width > 2, height > 2 else { return 0 }

    var laplacians = [Double]()
    laplacians.reserveCapacity((width - 2) * (height - 2))

    for y in 1..<(height - 1) {
      for x in 1..<(width - 1) {
        let center = Int(sample[y * width + x])
        let up = Int(sample[(y - 1) * width + x])
        let down = Int(sample[(y + 1) * width + x])
        let left = Int(sample[y * width + (x - 1)])
        let right = Int(sample[y * width + (x + 1)])
        laplacians.append(Double(up + down + left + right - 4 * center))
      }
    }

    let mean = laplacians.reduce(0, +) / Double(laplacians.count)
    let variance = laplacians.reduce(0) { $0 + ($1 - mean) * ($1 - mean) } / Double(laplacians.count)
    return variance
  }
}
