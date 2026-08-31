package edge.capabilities.billing.plugin
/**
 * Plugin interface used for accessing invoices available to an agent.
 */
interface IGatewayInvoicePlugin {
  /**
   * Return list of invoices having at least one policy for the producer code
   */
  function getAccountInvoices(account: Account): List<AccountInvoice>
  function canUserPayAnyInvoicesOnPaymentLine(paymentLine : PaymentGroupInfo) : boolean
  function getPaymentGroups(account: Account): PaymentGroupInfo[]

}
