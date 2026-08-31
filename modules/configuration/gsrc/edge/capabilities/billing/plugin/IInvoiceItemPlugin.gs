package edge.capabilities.billing.plugin
uses edge.capabilities.billing.dto.InvoiceItemDTO

/** Interface for a plugin that manages Invoice Items */
interface IInvoiceItemPlugin {
  /**
   * Converts an Invoice Item to an Invoice Item DTO.
   */
  function toDTO(invoiceItem : InvoiceItem) : InvoiceItemDTO

}
