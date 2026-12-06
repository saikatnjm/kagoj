import RootLayout, { baseMetadata, baseViewport } from "@/components/RootLayout";

export const metadata = baseMetadata("en");
export const viewport = baseViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="en">{children}</RootLayout>;
}
