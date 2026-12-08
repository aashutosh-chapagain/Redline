CREATE TABLE `device_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`current_site_id` text,
	FOREIGN KEY (`current_site_id`) REFERENCES `sites`(`id`) ON UPDATE no action ON DELETE no action
);
