import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AdminLoginProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminLogin({ open, onOpenChange }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const { login } = useAdmin();
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (password: string) => {
      const response = await apiRequest('POST', '/api/admin/login', { password });
      return response.json();
    },
    onSuccess: () => {
      login();
      onOpenChange(false);
      setPassword("");
      toast({
        title: "Login Successful",
        description: "You are now in admin mode.",
      });
    },
    onError: () => {
      toast({
        title: "Login Failed",
        description: "Invalid password. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim()) {
      loginMutation.mutate(password);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setPassword("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="admin-login-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-retro font-bold text-center">
            Admin Access
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="admin-password" className="block text-sm font-medium mb-2">
              Password
            </Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full"
              disabled={loginMutation.isPending}
              data-testid="admin-password-input"
            />
          </div>
          <div className="flex space-x-4">
            <Button
              type="submit"
              className="flex-1 bg-classic-blue hover:bg-opacity-90"
              disabled={loginMutation.isPending}
              data-testid="admin-login-submit"
            >
              {loginMutation.isPending ? "Logging in..." : "Login"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              disabled={loginMutation.isPending}
              data-testid="admin-login-cancel"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
