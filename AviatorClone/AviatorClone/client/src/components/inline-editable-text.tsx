import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Check, X, Edit } from "lucide-react";
import { useAdmin } from "@/hooks/use-admin";

interface InlineEditableTextProps {
  value: string;
  onSave: (newValue: string) => void;
  className?: string;
  placeholder?: string;
  testId?: string;
}

export function InlineEditableText({ 
  value, 
  onSave, 
  className = "", 
  placeholder = "",
  testId = ""
}: InlineEditableTextProps) {
  const { isAdminMode } = useAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);

  useEffect(() => {
    setEditValue(value);
  }, [value]);

  const handleSave = () => {
    onSave(editValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (!isAdminMode) {
    return <span className={className} data-testid={testId}>{value}</span>;
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-2 min-w-0">
        <Input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 min-w-0"
          autoFocus
          data-testid={`${testId}-input`}
        />
        <Button
          size="sm"
          variant="ghost"
          onClick={handleSave}
          className="text-green-600 hover:text-green-700 p-1 h-8 w-8"
          data-testid={`${testId}-save`}
        >
          <Check className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleCancel}
          className="text-red-600 hover:text-red-700 p-1 h-8 w-8"
          data-testid={`${testId}-cancel`}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-2 cursor-pointer" onClick={() => setIsEditing(true)}>
      <span className={className} data-testid={testId}>{value}</span>
      <Edit 
        className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" 
        data-testid={`${testId}-edit-icon`}
      />
    </div>
  );
}