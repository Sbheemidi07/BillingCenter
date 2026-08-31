package edge.capabilities.billing.plugin
uses edge.di.annotations.ForAllGwNodes
uses edge.capabilities.billing.dto.InvoiceSummaryDTO
uses edge.capabilities.currency.dto.AmountDTO

/**
 * Default implementation of invoice summary plugin.
 */
final class DefaultInvoiceSummaryPlugin implements IInvoiceSummaryPlugin {
  
  private var _breakdownPlugin : IInvoiceBreakdownPlugin
  private var _platformPlugin : IBillingCenterPlatformPlugin

  @ForAllGwNodes
  construct(breakdownPlugin : IInvoiceBreakdownPlugin, platformPlugin : IBillingCenterPlatformPlugin) {
    this._breakdownPlugin = breakdownPlugin
    this._platformPlugin = platformPlugin
  }


  override function summarizeInvoice(invoice : Invoice) : InvoiceSummaryDTO {
     final var result = new InvoiceSummaryDTO()
   
     setBaseFields(result, invoice)
     
     result.Breakdown = _breakdownPlugin.breakDown(invoice)
     result.PaidStatus = _platformPlugin.getInvoicePaidStatus(invoice);

     return result
  }
  
  
  /** Sets a 1-to-1 fields of the invoice. This method can be used by other plugins. */
  public static function setBaseFields(result : InvoiceSummaryDTO, invoice : Invoice) {
     result.EventDate = invoice.EventDate
     result.DueDate = invoice.DueDate
     result.InvoiceStatus = invoice.Status
     result.TotalValue = AmountDTO.fromMonetaryAmount(invoice.Amount)
     result.TotalPaid = AmountDTO.fromMonetaryAmount(invoice.Amount - invoice.AmountDue)
     result.AmountDue = AmountDTO.fromMonetaryAmount(invoice.AmountDue)
     result.InvoiceNumber = invoice.InvoiceNumber
     result.InvoiceId = invoice.PublicID
     var lastPaidInvoiceItem = invoice.InvoiceItems.sortByDescending(\item -> item.PaymentItems.last().ExecutedDate).first()
     result.LastPaymentDate = lastPaidInvoiceItem.PaymentItems.last().ExecutedDate
  }
}
