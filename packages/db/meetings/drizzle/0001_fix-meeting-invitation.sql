ALTER TABLE "meeting_invitation" ALTER COLUMN "invited_user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "meeting_invitation" ADD COLUMN "invited_email" text;--> statement-breakpoint
ALTER TABLE "meeting_invitation" ADD COLUMN "token_hash" text;--> statement-breakpoint
CREATE UNIQUE INDEX "meeting_invitation_user_pending_unique" ON "meeting_invitation" USING btree ("meeting_id","invited_user_id") WHERE "meeting_invitation"."invited_user_id" IS NOT NULL AND "meeting_invitation"."status" = 'PENDING';--> statement-breakpoint
CREATE UNIQUE INDEX "meeting_invitation_email_pending_unique" ON "meeting_invitation" USING btree ("meeting_id","invited_email") WHERE "meeting_invitation"."invited_email" IS NOT NULL AND "meeting_invitation"."status" = 'PENDING';--> statement-breakpoint
ALTER TABLE "meeting_invitation" ADD CONSTRAINT "meeting_invitation_recipient_check" CHECK ((
    ("meeting_invitation"."invited_user_id" IS NOT NULL AND "meeting_invitation"."invited_email" IS NULL)
    OR
    ("meeting_invitation"."invited_email" IS NOT NULL AND "meeting_invitation"."token_hash" IS NOT NULL AND "meeting_invitation"."invited_user_id" IS NULL)
    ));