ALTER TABLE "achats" ADD COLUMN "visite_source" text;--> statement-breakpoint
ALTER TABLE "achats" ADD COLUMN "visite_campagne" text;--> statement-breakpoint
ALTER TABLE "achats" ADD COLUMN "visite_contenu" text;--> statement-breakpoint
ALTER TABLE "achats" ADD COLUMN "visite_le" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "derniere_visite" jsonb;--> statement-breakpoint
ALTER TABLE "visites" ADD COLUMN "campagne" text;--> statement-breakpoint
ALTER TABLE "visites" ADD COLUMN "contenu" text;