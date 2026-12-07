CREATE TYPE "public"."estado_prueba" AS ENUM('borrador', 'publicada', 'archivada');--> statement-breakpoint
CREATE TYPE "public"."tipo_prueba" AS ENUM('intereses', 'aptitudes', 'personalidad', 'complementario', 'otro');--> statement-breakpoint
CREATE TYPE "public"."tipo_respuesta" AS ENUM('opcion_unica', 'si_no', 'likert', 'texto_abierto');--> statement-breakpoint
CREATE TABLE "escalas" (
	"id" uuid PRIMARY KEY NOT NULL,
	"prueba_id" uuid NOT NULL,
	"orden" integer NOT NULL,
	"codigo" text NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" uuid PRIMARY KEY NOT NULL,
	"seccion_id" uuid NOT NULL,
	"orden" integer NOT NULL,
	"enunciado" text NOT NULL,
	"escala_id" uuid,
	"inverso" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opciones" (
	"id" uuid PRIMARY KEY NOT NULL,
	"item_id" uuid NOT NULL,
	"orden" integer NOT NULL,
	"texto" text NOT NULL,
	"valor" integer DEFAULT 1 NOT NULL,
	"es_correcta" boolean DEFAULT false NOT NULL,
	"escala_id" uuid
);
--> statement-breakpoint
CREATE TABLE "pruebas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"sigla" text DEFAULT '' NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL,
	"tipo" "tipo_prueba" NOT NULL,
	"instrucciones" text DEFAULT '' NOT NULL,
	"edad_minima" integer,
	"estado" "estado_prueba" DEFAULT 'borrador' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "secciones" (
	"id" uuid PRIMARY KEY NOT NULL,
	"prueba_id" uuid NOT NULL,
	"orden" integer NOT NULL,
	"titulo" text NOT NULL,
	"instrucciones" text DEFAULT '' NOT NULL,
	"tiempo_limite_seg" integer,
	"tipo_respuesta" "tipo_respuesta" NOT NULL,
	"opciones_comunes" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "escalas" ADD CONSTRAINT "escalas_prueba_id_pruebas_id_fk" FOREIGN KEY ("prueba_id") REFERENCES "public"."pruebas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_seccion_id_secciones_id_fk" FOREIGN KEY ("seccion_id") REFERENCES "public"."secciones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_escala_id_escalas_id_fk" FOREIGN KEY ("escala_id") REFERENCES "public"."escalas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opciones" ADD CONSTRAINT "opciones_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opciones" ADD CONSTRAINT "opciones_escala_id_escalas_id_fk" FOREIGN KEY ("escala_id") REFERENCES "public"."escalas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "secciones" ADD CONSTRAINT "secciones_prueba_id_pruebas_id_fk" FOREIGN KEY ("prueba_id") REFERENCES "public"."pruebas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "escalas_prueba_idx" ON "escalas" USING btree ("prueba_id");--> statement-breakpoint
CREATE INDEX "items_seccion_idx" ON "items" USING btree ("seccion_id");--> statement-breakpoint
CREATE INDEX "opciones_item_idx" ON "opciones" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "secciones_prueba_idx" ON "secciones" USING btree ("prueba_id");