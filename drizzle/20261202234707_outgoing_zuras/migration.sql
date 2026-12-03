CREATE TABLE `time_templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`user_id` integer NOT NULL,
	`days` text NOT NULL,
	`times` text NOT NULL,
	CONSTRAINT `fk_time_templates_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
