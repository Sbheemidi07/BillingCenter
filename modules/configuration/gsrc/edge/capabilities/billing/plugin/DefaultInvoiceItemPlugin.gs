package edge.capabilities.billing.plugin

uses edge.capabilities.billing.dto.InvoiceItemDTO
uses edge.capabilities.currency.dto.AmountDTO
uses edge.di.annotations.ForAllGwNodes

class DefaultInvoiceItemPlugin implements IInvoiceItemPlugin {

  @ForAllGwNodes
  construct() {}

  override function toDTO(item : InvoiceItem) : InvoiceItemDTO {
    final var result = new InvoiceItemDTO()
    result.InvoiceNumber = item.Invoice != null ? item.Invoice.InvoiceNumber : ''
    result.Description = item.Description
    result.Amount = AmountDTO.fromMonetaryAmount(item.Amount)
    result.PaidAmount = AmountDTO.fromMonetaryAmount(item.PaidAmount)
    result.UnsettledGrossAmount = AmountDTO.fromMonetaryAmount(item.GrossUnsettledAmount)
    result.Settled = item.Settled
    result.InvoiceState = item.Invoice.Status.DisplayName
    result.PolicyId = item.PolicyPeriod == null ? null : item.PolicyPeriod.Policy.DisplayName
    result.InvoiceItemType = item.Type
    result.ChargeName = item.Charge.DisplayName
    result.LineOfBusiness = item.PolicyPeriod.Policy.LOBCode
    result.EventDate = item.EventDate
    result.DueDate = item.Invoice.PaymentDueDate
    result.LastPaymentDate = item.PaymentItems.last().ExecutedDate
    return result
  }
}
