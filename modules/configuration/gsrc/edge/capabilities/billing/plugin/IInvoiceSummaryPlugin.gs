package edge.capabilities.billing.plugin
uses edge.capabilities.billing.dto.InvoiceSummaryDTO

/**
 * Interface to summarize one invoice and provide user details for it.
 */
interface IInvoiceSummaryPlugin {
  /** Provides an invoice summary for the invocie. */
  function summarizeInvoice(invoice : Invoice) : InvoiceSummaryDTO
}
