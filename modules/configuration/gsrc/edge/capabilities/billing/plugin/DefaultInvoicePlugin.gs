package edge.capabilities.billing.plugin
uses edge.capabilities.billing.dto.InvoiceDTO
uses edge.di.annotations.ForAllGwNodes
uses edge.capabilities.currency.dto.AmountDTO

class DefaultInvoicePlugin implements IInvoicePlugin {
  
  private var _paymentGroupPlugin : IPaymentGroupPlugin
  private var _invoiceItemPlugin : IInvoiceItemPlugin

  @ForAllGwNodes
  @Param("paymentGroupPlugin", "Plugin used to determine related payment group for each invoice")
  construct(paymentGroupPlugin : IPaymentGroupPlugin, invoiceItemPlugin : IInvoiceItemPlugin) {
    _paymentGroupPlugin = paymentGroupPlugin
    _invoiceItemPlugin = invoiceItemPlugin
  }

  override function toDTO(invoice : Invoice) : InvoiceDTO {
    final var result = new InvoiceDTO()
    setBaseFields(result, invoice)
    result.InvoiceItems = invoice.InvoiceItems.map(\invoiceItem -> _invoiceItemPlugin.toDTO(invoiceItem))
    result.PaymentGroupId = _paymentGroupPlugin.getOwningGroupId(invoice)
    return result    
  }

  /** Sets base field (which are available directly on item) to the DTO. */  
  public static function setBaseFields(dto : InvoiceDTO, invoice : Invoice) {
    dto.Number = invoice.InvoiceNumber
    dto.DueDate = invoice.DueDate
    dto.AmountDue = AmountDTO.fromMonetaryAmount(invoice.AmountDue)
    dto.AmountTotal = AmountDTO.fromMonetaryAmount(invoice.Amount)
    dto.AmountPaid = AmountDTO.fromMonetaryAmount(invoice.Amount - invoice.AmountDue)
    dto.InvoiceStatus = invoice.Status
    dto.EventDate = invoice.Date
    dto.ID = invoice.PublicID
  }

}
