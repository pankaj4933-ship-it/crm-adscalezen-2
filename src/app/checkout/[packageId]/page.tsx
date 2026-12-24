import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ServiceCheckoutView } from '@/components/payments/service-checkout-view';
import {
  ALL_SERVICE_PACKAGES,
  findServicePackageById,
} from '@/lib/payments/config';

export function generateStaticParams() {
  return ALL_SERVICE_PACKAGES.map((pkg) => ({ packageId: pkg.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ packageId: string }>;
}): Promise<Metadata> {
  const { packageId } = await params;
  const pkg = findServicePackageById(packageId);
  if (!pkg) {
    return { title: 'Checkout Not Found' };
  }
  return {
    title: `Checkout — ${pkg.name}`,
    description: pkg.description,
  };
}

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ packageId: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { packageId } = await params;
  const { ref } = await searchParams;
  const pkg = findServicePackageById(packageId);

  if (!pkg) {
    notFound();
  }

  return <ServiceCheckoutView pkg={pkg} referralCode={ref} />;
}
