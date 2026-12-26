CREATE TABLE `workspace_template_unlocks` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`template_id` text NOT NULL,
	`stripe_session_id` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`unlocked_at` integer NOT NULL,
	FOREIGN KEY (`workspace_id`) REFERENCES `workspaces`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`template_id`) REFERENCES `templates`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `workspace_template_unlocks_workspace_template_uq` ON `workspace_template_unlocks` (`workspace_id`,`template_id`);--> statement-breakpoint
CREATE INDEX `workspace_template_unlocks_session_idx` ON `workspace_template_unlocks` (`stripe_session_id`);
