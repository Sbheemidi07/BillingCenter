package edge.capabilities.billing.plugin
uses entity.Invoice
uses edge.capabilities.billing.dto.InvoiceBreakdownDTO

/**
 * This plugin is used to classify breakdown for the invoice items. It may classify items as tax, premium, etc...
 */
interface IInvoiceBreakdownPlugin {
  /**
   * Calculates invoice fee breakdown. It should break down a total sum of the invoice, not a
   * "paid" or "remaining" items.
   */
  public function breakDown(invoice : Invoice) : InvoiceBreakdownDTO
}
