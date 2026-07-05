import { PublicLayout } from "@/components/public-layout";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PublicLayout>
      <div className="flex flex-1 items-center justify-center px-4">
        {children}
      </div>
    </PublicLayout>
  );
}
