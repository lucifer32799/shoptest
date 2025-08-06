import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface EditableTextProps {
  contentKey: string;
  defaultValue: string;
  className?: string;
  children?: React.ReactNode;
  'data-testid'?: string;
}

export function EditableText({ 
  contentKey, 
  defaultValue, 
  className = "", 
  children,
  'data-testid': testId
}: EditableTextProps) {
  const { isAdminMode } = useAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const queryClient = useQueryClient();

  // Get content from cache
  const content = queryClient.getQueryData<Record<string, string>>(['/api/content']);
  const currentValue = content?.[contentKey] || defaultValue;

  useEffect(() => {
    setValue(currentValue);
  }, [currentValue]);

  const updateMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      const response = await apiRequest('POST', '/api/content', {
        key,
        value,
        type: 'text'
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/content'] });
    },
  });

  const handleSave = () => {
    if (value !== currentValue) {
      updateMutation.mutate({ key: contentKey, value });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      setValue(currentValue);
      setIsEditing(false);
    }
  };

  if (!isAdminMode) {
    return (
      <span className={className} data-testid={testId}>
        {children || currentValue}
      </span>
    );
  }

  if (isEditing) {
    return (
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn(
          className,
          "bg-transparent border-2 border-classic-blue rounded px-2 py-1 outline-none"
        )}
        autoFocus
        data-testid={testId}
      />
    );
  }

  return (
    <span
      className={cn(
        className,
        "editable-outline cursor-text hover:bg-blue-50 hover:bg-opacity-50 px-2 py-1 rounded transition-colors"
      )}
      onClick={() => setIsEditing(true)}
      data-testid={testId}
    >
      {children || currentValue}
    </span>
  );
}
