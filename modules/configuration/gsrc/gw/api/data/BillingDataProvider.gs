package gw.api.data

uses com.google.gdata.util.common.base.Pair
uses edge.PlatformSupport.Bundle
uses edge.capabilities.billing.BillingTestDataCreationHandler
uses gw.api.database.Query
uses gw.api.system.BCLoggerCategory
uses gw.api.util.CurrencyUtil
uses gw.api.web.payment.DirectBillPaymentFactory
uses gw.pl.currency.MonetaryAmount
uses gw.workqueue.WorkQueueTestUtil

class BillingDataProvider extends AbstractSampleDataProvider  {

  private final var mmurphy = "3122297458"
  private final var jbloggs = "9401883862"
  private final var rfowler = "8703719436"

  override property get AlreadyLoaded() : boolean {
    return false
  }

  override function load() {
    WorkQueueTestUtil.stopAndWaitUntilStopped(BatchProcessType.TC_INVOICE)
    WorkQueueTestUtil.stopAndWaitUntilStopped(BatchProcessType.TC_INVOICEDUE)

    generateBillingDataForAccount(mmurphy)
    generateBillingDataForAccount(jbloggs)
    generateBillingDataForAccount(rfowler)

    new BillingTestDataCreationHandler().setBillingAsAccountLevel(jbloggs)

    WorkQueueTestUtil.restartWorkersAndWaitUntilWorkFinishedThenStop(BatchProcessType.TC_INVOICE)
    WorkQueueTestUtil.restartWorkersAndWaitUntilWorkFinishedThenStop(BatchProcessType.TC_INVOICEDUE)
  }

  override property get CollectionName() : String {
    return "Billing Data for Portals Provider"
  }

  private function generateBillingDataForAccount(accountNumber : String) {
    var account = getAccount(accountNumber)

    if (account == null) {
      BCLoggerCategory.INVOICE.error("  - cannot find account " + accountNumber + ". Skipping billing data generation. Please load portals sample data in PC first")
      return
    }

    if (invoiceItemsToPay(account.Invoices).allMatch(\ii -> isInvoiceItemWithPayment(ii))) {
      BCLoggerCategory.INVOICE.info("  - billing data for account " + accountNumber + " already exists. Skipping.")
      return
    }

    Bundle.transaction(\bundle -> executPayment(bundle, account), 'su')

    BCLoggerCategory.INVOICE.info("  - billing data for account " + accountNumber + " has been loaded successfully")
  }

  private function executPayment(bundle : Bundle, account : Account) {
    final var bundledAccount = bundle.add(account)
    final var bundledInvoices = bundledAccount.Invoices.map(\invoice -> bundle.add(invoice))
    final var invoiceItems = invoiceItemsToPay(bundledInvoices)

    bundledInvoices[0].setPaymentDueDate(Date.Now)
    bundledInvoices[0].setEventDate(Date.Now)

    var amountToPay = 10 * invoiceItems.size()
    var cashInstrument = new PaymentInstrument()
    cashInstrument.PaymentMethod = PaymentMethod.TC_CASH

    var directBillMoneyReceived = DirectBillPaymentFactory.createDirectBillMoneyRcvd(
        bundledAccount, cashInstrument, new MonetaryAmount(amountToPay, CurrencyUtil.getDefaultCurrency()))

    var payment = DirectBillPaymentFactory.createDirectBillPaymentForInvoiceItems(directBillMoneyReceived, invoiceItems)

    for (invoiceItem in invoiceItems) {
      final var eligibleFunds = invoiceItem.GrossUnsettledAmount.Amount < 10 ? invoiceItem.GrossUnsettledAmount.Amount : 10

      if (eligibleFunds > 0) {
        payment.getDistItemFor(invoiceItem).GrossAmountToApply = new MonetaryAmount(eligibleFunds, CurrencyUtil.getDefaultCurrency())
      }
    }

    payment.execute()
  }

  /**
   * Select first invoice item for each item type per policy period. Skip commision reminders.
   */
  private function invoiceItemsToPay(invoices : Invoice[]) : List<InvoiceItem> {
    var invoiceItems = invoices.flatMap<InvoiceItem>(\inv -> inv.InvoiceItems.toList())
    var uniqueInvoiceItems = new LinkedList<InvoiceItem>();
    var typeSet = new HashSet<Pair<InvoiceItemType, PolicyPeriod>>();

    for (var ii in invoiceItems) {
      var itemIdentifier = new Pair(ii.Type, ii.PolicyPeriod)
      if (!typeSet.contains(itemIdentifier) && ii.Type != InvoiceItemType.TC_COMMISSIONREMAINDER) {
        uniqueInvoiceItems.add(ii);
        typeSet.add(itemIdentifier);
      }
    }

    return uniqueInvoiceItems
  }

  private function isInvoiceItemWithPayment(ii : InvoiceItem) : boolean {
    return ii.PaidAmount.Amount > 0
  }

  private function getAccount(accountNumber : String) : Account {
    return Query.make(Account).compare("AccountNumber", Equals, accountNumber).select().AtMostOneRow
  }
}
