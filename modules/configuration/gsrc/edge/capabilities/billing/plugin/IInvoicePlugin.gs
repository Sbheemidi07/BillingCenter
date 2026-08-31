package edge.capabilities.billing.plugin
uses edge.capabilities.billing.dto.InvoiceDTO

/** Interface for dealing with invoices (building invoice details. */
interface IInvoicePlugin {
  /**
   * Converts an Invoice to an Invoice DTO.
   */
  function toDTO(invoice : Invoice) : InvoiceDTO
}
