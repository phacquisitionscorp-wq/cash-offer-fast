import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

interface Lead {
  id: string;
  property_address: string;
  full_name: string;
  phone: string;
  email: string;
  created_at: string;
}

const AdminDashboard = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/admin");
        return;
      }
      fetchLeads();
    };
    checkAuth();
  }, [navigate]);

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setLeads(data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">Lead Submissions</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {leads.length} total lead{leads.length !== 1 && "s"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : leads.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No leads yet. They will appear here once someone submits the form.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border gold-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b gold-border bg-secondary">
                  <th className="text-left px-4 py-3 font-semibold">Name</th>
                  <th className="text-left px-4 py-3 font-semibold">Property Address</th>
                  <th className="text-left px-4 py-3 font-semibold">Phone</th>
                  <th className="text-left px-4 py-3 font-semibold">Email</th>
                  <th className="text-left px-4 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                    <td className="px-4 py-3">{lead.full_name}</td>
                    <td className="px-4 py-3">{lead.property_address}</td>
                    <td className="px-4 py-3">
                      <a href={`tel:${lead.phone}`} className="hover:text-primary transition-colors">
                        {lead.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <a href={`mailto:${lead.email}`} className="hover:text-primary transition-colors">
                        {lead.email}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
