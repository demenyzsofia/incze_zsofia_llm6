import React from "react";
import { Eye, Pencil, Trash2, Plus } from "lucide-react";
import { Button } from "./Button";

interface ProductCardProps {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onAddToCart: (id: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  name,
  description,
  price,
  stock,
  onView,
  onEdit,
  onDelete,
  onAddToCart,
}) => {
  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-4">
      <h4 className="text-card-foreground font-normal text-[13.2px]">{name}</h4>

      <p className="text-muted text-small">{description}</p>

      <div className="flex justify-between items-center">
        <span className="text-muted text-small">Stock: {stock}</span>
        <span className="text-primary font-medium text-[12.8px]">
          ${price.toFixed(2)}
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="outline"
          onClick={() => onView(id)}
          className="flex items-center gap-2"
        >
          <span>View</span>
          <Eye className="w-3.5 h-3.5" />
        </Button>

        <Button
          variant="outline"
          onClick={() => onEdit(id)}
          className="flex items-center gap-2"
        >
          <span>Edit</span>
          <Pencil className="w-3.5 h-3.5" />
        </Button>

        <Button variant="danger" onClick={() => onDelete(id)} className="!p-2">
          <Trash2 className="w-3.5 h-3.5" />
        </Button>

        <Button
          variant="default"
          onClick={() => onAddToCart(id)}
          className="!p-2 bg-green-600 hover:bg-green-700 ml-auto"
          disabled={stock <= 0}
          title={stock <= 0 ? "Out of stock" : "Add to cart"}
        >
          <Plus className="w-3.5 h-3.5 text-white" />
        </Button>
      </div>
    </div>
  );
};
