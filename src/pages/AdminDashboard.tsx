import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import DealsTab from "@/components/DealsTab";

interface Lead {
  id: string;
  property_address: string;
  full_name: string;
  phone: string;
  email: string;
  created_at: string;
}

interface JVInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  created_at: string;
}

interface InvestorInquiry {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  investment_areas: string;
  property_types: string;
  message: string;
  created_at: string;
}

const AdminDashboard = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [jvInquiries, setJvInquiries] = useState<JVInquiry[]>([]);
  const [investorInquiries, setInvestorInquiries] = useState<InvestorInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/admin");
        return;
      }
      fetchAllData();
    };
    checkAuth();
  }, [navigate]);

  const fetchAllData = async () => {
    const [leadsRes, jvRes, investorRes] = await Promise.all([
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
      supabase.from("jv_inquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("investor_inquiries").select("*").order("created_at", { ascending: false }),
    ]);
    if (leadsRes.data) setLeads(leadsRes.data);
    if (jvRes.data) setJvInquiries(jvRes.data);
    if (investorRes.data) setInvestorInquiries(investorRes.data);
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
          <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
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
        ) : (
          <Tabs defaultValue="leads" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="leads" className="gap-2">
                Leads <Badge variant="secondary" className="ml-1">{leads.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="jv" className="gap-2">
                JV Inquiries <Badge variant="secondary" className="ml-1">{jvInquiries.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="investors" className="gap-2">
                Investor Inquiries <Badge variant="secondary" className="ml-1">{investorInquiries.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="deals" className="gap-2">
                Deal Scraper
              </TabsTrigger>
            </TabsList>

            <TabsContent value="leads">
              {leads.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">No leads yet.</div>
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
                          <td className="px-4 py-3"><a href={`tel:${lead.phone}`} className="hover:text-primary transition-colors">{lead.phone}</a></td>
                          <td className="px-4 py-3"><a href={`mailto:${lead.email}`} className="hover:text-primary transition-colors">{lead.email}</a></td>
                          <td className="px-4 py-3 text-muted-foreground">{new Date(lead.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="jv">
              {jvInquiries.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">No JV inquiries yet.</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border gold-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b gold-border bg-secondary">
                        <th className="text-left px-4 py-3 font-semibold">Name</th>
                        <th className="text-left px-4 py-3 font-semibold">Phone</th>
                        <th className="text-left px-4 py-3 font-semibold">Email</th>
                        <th className="text-left px-4 py-3 font-semibold">Message</th>
                        <th className="text-left px-4 py-3 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jvInquiries.map((jv) => (
                        <tr key={jv.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                          <td className="px-4 py-3">{jv.name}</td>
                          <td className="px-4 py-3"><a href={`tel:${jv.phone}`} className="hover:text-primary transition-colors">{jv.phone}</a></td>
                          <td className="px-4 py-3"><a href={`mailto:${jv.email}`} className="hover:text-primary transition-colors">{jv.email}</a></td>
                          <td className="px-4 py-3 max-w-xs truncate">{jv.message}</td>
                          <td className="px-4 py-3 text-muted-foreground">{new Date(jv.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="investors">
              {investorInquiries.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">No investor inquiries yet.</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border gold-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b gold-border bg-secondary">
                        <th className="text-left px-4 py-3 font-semibold">Name</th>
                        <th className="text-left px-4 py-3 font-semibold">Phone</th>
                        <th className="text-left px-4 py-3 font-semibold">Email</th>
                        <th className="text-left px-4 py-3 font-semibold">Investment Areas</th>
                        <th className="text-left px-4 py-3 font-semibold">Property Types</th>
                        <th className="text-left px-4 py-3 font-semibold">Message</th>
                        <th className="text-left px-4 py-3 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {investorInquiries.map((inv) => (
                        <tr key={inv.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                          <td className="px-4 py-3">{inv.full_name}</td>
                          <td className="px-4 py-3"><a href={`tel:${inv.phone}`} className="hover:text-primary transition-colors">{inv.phone}</a></td>
                          <td className="px-4 py-3"><a href={`mailto:${inv.email}`} className="hover:text-primary transition-colors">{inv.email}</a></td>
                          <td className="px-4 py-3">{inv.investment_areas}</td>
                          <td className="px-4 py-3">{inv.property_types}</td>
                          <td className="px-4 py-3 max-w-xs truncate">{inv.message}</td>
                          <td className="px-4 py-3 text-muted-foreground">{new Date(inv.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="deals">
              <DealsTab />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
