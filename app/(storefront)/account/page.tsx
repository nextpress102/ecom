import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import Link from "next/link";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?callbackUrl=/account");

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <h1 className="font-heading text-3xl md:text-4xl font-light mb-8">My Account</h1>

      <div className="grid md:grid-cols-4 gap-8">
        <nav className="space-y-2">
          <Link href="/account" className="block py-2 text-sm font-medium border-b border-black">
            Profile
          </Link>
          <Link href="/account/orders" className="block py-2 text-sm text-gray-muted hover:text-black">
            Orders
          </Link>
          <Link href="/wishlist" className="block py-2 text-sm text-gray-muted hover:text-black">
            Wishlist
          </Link>
        </nav>

        <div className="md:col-span-3">
          <div className="border border-gray-border p-6">
            <h2 className="text-xs uppercase tracking-luxury mb-6">Profile Information</h2>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-gray-muted">Name</dt>
                <dd className="font-medium mt-1">{user.name}</dd>
              </div>
              <div>
                <dt className="text-gray-muted">Email</dt>
                <dd className="font-medium mt-1">{user.email}</dd>
              </div>
              <div>
                <dt className="text-gray-muted">Phone</dt>
                <dd className="font-medium mt-1">{user.phone || "Not provided"}</dd>
              </div>
              <div>
                <dt className="text-gray-muted">Member Since</dt>
                <dd className="font-medium mt-1">
                  {new Date(user.createdAt).toLocaleDateString("en-PK", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
