import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  dbGetProductsByWorkshopId,
  dbGetTechnicalServices,
  dbGetWorkshopByIdOrSlug,
} from "@/lib/db";
import { WorkshopShowcaseView } from "@/components/workshop/workshop-showcase-view";

export const dynamic = "force-dynamic";

interface WorkshopPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: WorkshopPageProps): Promise<Metadata> {
  const { slug } = await params;
  const workshop = await dbGetWorkshopByIdOrSlug(slug);

  if (!workshop) {
    return {
      title: "Taller no encontrado",
    };
  }

  return {
    title: `${workshop.name} — Escaparate Técnico Verificado`,
    description: `${workshop.bio} Ubicado en Cartagena (${workshop.neighborhood}). Vitrina de inventario certificado y servicios con custodia Escrow.`,
  };
}

export default async function WorkshopSlugPage({ params }: WorkshopPageProps) {
  const { slug } = await params;
  const workshop = await dbGetWorkshopByIdOrSlug(slug);

  if (!workshop) {
    notFound();
  }

  const [allWorkshopProducts, allServices] = await Promise.all([
    dbGetProductsByWorkshopId(workshop.id),
    dbGetTechnicalServices(),
  ]);

  const activeProducts = allWorkshopProducts.filter(
    (p) => p.isActive !== false && p.stock > 0
  );
  const services = allServices.filter((svc) => workshop.serviceIds.includes(svc.id));

  return (
    <div className="relative min-h-screen py-8">
      <div className="grid-bg opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <WorkshopShowcaseView
          workshop={workshop}
          products={activeProducts}
          services={services}
        />
      </div>
    </div>
  );
}
