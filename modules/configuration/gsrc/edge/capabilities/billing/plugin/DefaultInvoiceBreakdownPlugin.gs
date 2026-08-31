package edge.capabilities.billing.plugin
uses edge.capabilities.billing.dto.InvoiceBreakdownDTO
uses edge.di.annotations.ForAllGwNodes
uses edge.capabilities.currency.dto.AmountDTO
uses gw.pl.currency.MonetaryAmount
uses java.math.BigDecimal

/**
 * Default implementation of inovice breakdown plugin.
 */
final class DefaultInvoiceBreakdownPlugin implements IInvoiceBreakdownPlugin {

  @ForAllGwNodes
  construct() {
  }

  override function breakDown(invoice : Invoice) : InvoiceBreakdownDTO {
    var premium = new MonetaryAmount(BigDecimal.ZERO, invoice.Currency)
    var taxes = new MonetaryAmount(BigDecimal.ZERO, invoice.Currency)
    var charges = new MonetaryAmount(BigDecimal.ZERO, invoice.Currency)

    for (item in invoice.InvoiceItems) {
      switch (item.Charge.DisplayName) {
        case "Late Fee":
        case "Policy Late Fee":
        case "Reinstallment":
            charges += item.Amount
            break
        case "Tax":
        case "Taxes":
            taxes += item.Amount
            break
        default:
          premium += item.Amount
          break
      }

    }
    var result = new InvoiceBreakdownDTO()
    result.Premium = AmountDTO.fromMonetaryAmount(premium)
    result.Taxes = AmountDTO.fromMonetaryAmount(taxes)
    result.Charges = AmountDTO.fromMonetaryAmount(charges)

    return result
  }

}
