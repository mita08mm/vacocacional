ALTER TYPE "public"."tipo_respuesta" ADD VALUE 'seleccion_multiple' BEFORE 'si_no';--> statement-breakpoint
ALTER TYPE "public"."tipo_respuesta" ADD VALUE 'lista_palabras';--> statement-breakpoint
CREATE TABLE "imagenes" (
	"id" text PRIMARY KEY NOT NULL,
	"tipo" text NOT NULL,
	"bytes" integer NOT NULL,
	"datos" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "opciones" ALTER COLUMN "texto" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "escalas" ADD COLUMN "penalizacion_error" real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "imagen_id" text;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "opcion_correcta" integer;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "ejemplo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "explicacion" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "opciones" ADD COLUMN "imagen_id" text;--> statement-breakpoint
ALTER TABLE "secciones" ADD COLUMN "letra" text;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_imagen_id_imagenes_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."imagenes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opciones" ADD CONSTRAINT "opciones_imagen_id_imagenes_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."imagenes"("id") ON DELETE no action ON UPDATE no action;