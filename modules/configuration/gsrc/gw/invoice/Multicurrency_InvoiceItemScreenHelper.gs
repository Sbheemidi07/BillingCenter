package gw.invoice

/**
 * A helper class used in Multicurrency_InvoiceItemDetailPopup.pcf
 * and Multicurrency_InvoiceItemsLV.pcf
 */
@Export
class Multicurrency_InvoiceItemScreenHelper {
  /**
   * Navigates to the corresponding detail or summary screen
   * based on the payer of the given {@link InvoiceItem}
   *
   * @param invoiceItem InvoiceItem to determine the payer from
   */
  static function multicurrency_goToPayer(invoiceItem : InvoiceItem) {
    var payer = invoiceItem.getPayer()
    if (payer typeis Producer) {
      pcf.Multicurrency_ProducerDetail.push(payer.ProducerCurrencyGroup.MainProducer ?: payer)
      return
    }
    pcf.Multicurrency_AccountSummary.push((payer as Account).AccountCurrencyGroup.MainAccount ?: payer as Account)
  }
}