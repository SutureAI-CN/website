import React from "react";
import { resolveWidgetComponent } from "./registry.js";

export default function WidgetSlot({ widgets }) {
  const renderable = (widgets || [])
    .map((descriptor) => ({
      descriptor,
      Component: resolveWidgetComponent(descriptor.id),
    }))
    .filter((entry) => Boolean(entry.Component));

  if (renderable.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {renderable.map(({ descriptor, Component }) => (
        <Component key={descriptor.id} descriptor={descriptor} />
      ))}
    </div>
  );
}
