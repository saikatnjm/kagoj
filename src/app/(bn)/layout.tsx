import RootLayout, { baseMetadata, baseViewport } from "@/components/RootLayout";

export const metadata = baseMetadata("bn");
export const viewport = baseViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="bn">{children}</RootLayout>;
}
