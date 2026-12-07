import ServiceStatusWidget from "./ServiceStatusWidget.jsx";

/**
 * Registry mapping backend widget IDs (/api/v1/widgets) to React components.
 * Add new interactive widgets here without modifying page layouts.
 */
export const WIDGET_REGISTRY = {
  "status-ping": ServiceStatusWidget,
};

export function resolveWidgetComponent(widgetId) {
  return WIDGET_REGISTRY[widgetId] || null;
}
