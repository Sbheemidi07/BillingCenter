package edge.capabilities.billing.demo

uses java.util.ArrayList
uses java.math.BigDecimal
uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses edge.capabilities.billing.plugin.PaymentInstrumentTokenHelper
uses gw.api.web.payment.DirectBillPaymentFactory
uses gw.pl.currency.MonetaryAmount
uses gw.api.util.CurrencyUtil

/**
 * Platform support for the demo plugin.
 */
class DemoPlatformSupport {

  /**
   * Creates an invoice payment. API used is different between different platforms. BC3 stores data on the payment.
   * BC7 and newer uses payment instruments. BC8 supports multicurrency.
   * <p><em>Reason.</em>Billing center API and flows are quite different in different billing centers. BC3 stores
   * payment details on the PaymentReceived. BC7 moves that to a PaymentInstrument. And BC8 adds a multicurrency
   * support.</p>
   */
  @Param("account", "Account of the user")
  @Param("amountPaid", "Amount to pay chosen by a user in the portal UI")
  @Param("paymentInstrument", "Payment instrument as configuren by user in the UI")
  @Returns("Payment distribution")
  public static function createInvoicePayment(account : Account, amountPaid : BigDecimal, paymentInstrumentDTO : PaymentInstrumentDTO) : DirectBillMoneyRcvd {
    final var paymentMethod = paymentInstrumentDTO.PaymentMethod
    final var paymentInstrument = new PaymentInstrument()
    paymentInstrument.PaymentMethod = paymentInstrumentDTO.PaymentMethod
    paymentInstrument.Token = PaymentInstrumentTokenHelper.toToken(paymentInstrumentDTO)
    final var directBillMoneyReceived =
          DirectBillPaymentFactory.createDirectBillMoneyRcvd(account, paymentInstrument, new MonetaryAmount(amountPaid, CurrencyUtil.getDefaultCurrency()))
          
    return directBillMoneyReceived
  }

  /**
   * Checks for overpay. BC8 adds multicurrency support so API and implementations are different.
   */
  public  static function checkOverpay(amount : BigDecimal, invoiceItems : List<InvoiceItem>) {
    var totalInvoiced = BigDecimal.ZERO
    invoiceItems.each(\ item -> { totalInvoiced += item.GrossUnsettledAmount.Amount })

    if (totalInvoiced < amount) {
      throw new java.lang.IllegalArgumentException("Overpay is not allowed now")
    }
  }

  public static function distributeFunds(payment : DirectBillPayment, amount : BigDecimal, invoices : Invoice[]) {
    final var items = new ArrayList<InvoiceItem>()
    invoices.each(\ invoice -> items.addAll(invoice.InvoiceItems.toList()))
    
    items.sort(\ i1, i2 -> compareItems(i1, i2) < 0)
    
    final var itemIterator = items.iterator()
    
    /* We always can distribute all the money. */
    while (amount > 0 && itemIterator.hasNext()) {
      final var invoiceItem = itemIterator.next()
      final var eligibleFunds = invoiceItem.GrossUnsettledAmount.Amount < amount ? invoiceItem.GrossUnsettledAmount.Amount : amount
      
      /* Do not steal from overpaid lines. */
      if (eligibleFunds > 0) {
        payment.getDistItemFor(invoiceItem).GrossAmountToApply = new MonetaryAmount(eligibleFunds, CurrencyUtil.getDefaultCurrency())
        amount -= eligibleFunds
      }
    }
  }
  
  private static function compareItems(item1 : InvoiceItem, item2 : InvoiceItem) : int {
    final var dueCmp = item1.Invoice.DueDate.compareTo(item2.Invoice.DueDate)
    if (dueCmp != 0) {
      return dueCmp
    }
    
    final var createCmp = item1.EventDate.compareTo(item2.EventDate)
    if (createCmp != 0) {
      return createCmp
    }
    
    return item1.DisplayName.compareTo(item2.DisplayName)
  }


}
