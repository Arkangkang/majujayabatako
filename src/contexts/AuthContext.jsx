import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const CustomerAuthContext = createContext();

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCustomerProfile = async (currentSession) => {
    if (!currentSession?.user) {
      setCustomer(null);
      setSession(null);
      setLoading(false);
      return;
    }

    const user = currentSession.user;

    const { data, error } = await supabase
      .from("customer_accounts")
      .select("*")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Gagal mengambil profil customer:", error.message);
    }

    setSession(currentSession);
    setCustomer(
      data || {
        auth_user_id: user.id,
        email: user.email,
        full_name: user.email?.split("@")[0],
      }
    );

    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      loadCustomerProfile(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (!mounted) return;
        loadCustomerProfile(currentSession);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setCustomer(null);
    setSession(null);
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        session,
        loading,
        logout,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export const useCustomerAuth = () => useContext(CustomerAuthContext);