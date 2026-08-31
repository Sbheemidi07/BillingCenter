package edge.capabilities.billing.plugin
uses entity.Invoice

/**
 * Plugin interface used for integration with different XCenters.
 */
interface IBillingCenterPlatformPlugin {
  /**
   * Returns an "invoice paid" status to display in the UI. PaidStatus field on the invoice was deprecated in
   * BC 3 and was removed in BC 8. However, this status is displayed in the UI. So configurator should provide proper
   * logic for that purposes. Default implementations of IBillingCenterPlatformPlugin tries to use built-in functionality but
   * this can be easily changed.
   */
  function getInvoicePaidStatus(invoice : Invoice) : typekey.InvoicePaidStatus
}
