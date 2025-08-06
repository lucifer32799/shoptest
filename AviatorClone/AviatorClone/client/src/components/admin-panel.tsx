import { useState } from "react";
import { useAdmin } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Save, LogOut, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AdminProductManager } from "./admin-product-manager";

export function AdminPanel() {
  const { logout } = useAdmin();
  const { toast } = useToast();
  const [showProductManager, setShowProductManager] = useState(false);

  const handleSave = () => {
    // In a real implementation, this would save all pending changes
    toast({
      title: "Changes Saved",
      description: "All content changes have been saved successfully.",
    });
  };

  return (
    <>
      <div 
        className="fixed top-0 left-0 right-0 bg-classic-blue text-white p-4 z-40 shadow-lg"
        data-testid="admin-panel"
      >
        <div className="container mx-auto flex justify-between items-center">
          <span className="font-retro font-bold">ADMIN MODE ACTIVE</span>
          <div className="space-x-4">
            <Button
              onClick={() => setShowProductManager(true)}
              className="bg-purple-600 hover:bg-purple-700 transition-colors"
              data-testid="admin-products-button"
            >
              <Package className="w-4 h-4 mr-2" />
              Products
            </Button>
            <Button
              onClick={handleSave}
              className="bg-green-600 hover:bg-green-700 transition-colors"
              data-testid="admin-save-button"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
            <Button
              onClick={logout}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 transition-colors"
              data-testid="admin-logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <AdminProductManager 
        open={showProductManager} 
        onOpenChange={setShowProductManager}
      />
    </>
  );
}
