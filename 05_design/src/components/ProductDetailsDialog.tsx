import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./Dialog";

interface ProductDetailsProps {
  open: boolean;
  onClose: () => void;
  product: {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
  };
}

export const ProductDetailsDialog: React.FC<ProductDetailsProps> = ({
  open,
  onClose,
  product,
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Product Details</DialogTitle>
        </DialogHeader>

        <div className="mt-4">
          <h3 className="text-[16px] font-medium text-card-foreground">
            {product.name}
          </h3>

          <p className="mt-4 text-muted text-base leading-relaxed">
            {product.description}
          </p>

          <div className="h-[1px] bg-border my-4" />

          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Price:</span>
              <span className="text-primary font-medium">
                $ {product.price.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted">Stock:</span>
              <span className="text-card-foreground">
                {product.stock} units
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted">Product ID:</span>
              <span className="text-card-foreground">{product.id}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
