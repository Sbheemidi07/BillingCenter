package edge.capabilities.billing.plugin
uses gw.lang.Returns
uses entity.Invoice
uses entity.Account
uses gw.lang.Param
uses java.lang.String
uses edge.capabilities.billing.plugin.PaymentGroupInfo
uses edge.capabilities.billing.dto.PaymentInstrumentDTO

/**
 * Interfate to payment groups for the account management portal. This interface provides a payment-group-related functionality
 * to the account management portal.
 */
interface IPaymentGroupPlugin {
  /**
   * Provides information about payment groups for the given account.
   */
   public function getPaymentGroups(account : Account) : PaymentGroupInfo[]

  /**
   * Provides information about the invoice stream with all invoices for the given account.
   */
  public function getInvoiceStreamDetails(account : Account, invoiceStreamId : String) : PaymentGroupInfo

  /**
   * Retrieves an invoice stream based on id
   *
   * @param invoiceStreamId
   * @return
   */
  public function getStreamById(invoiceStreamId : String) : InvoiceStream

  /**
   * Create a PaymentGroupInfo object with all invoices based on the provided invoice stream
   *
   * @param invoiceStream
   * @return PaymentGroupInfo based on the provided invoice stream
   */
  public function streamToGroupWithAllInvoices(stream: InvoiceStream): PaymentGroupInfo

  /**
   * Returns information about specific payment group for the account management portal.
   */
  @Param("account", "Account to get a payment info for")
  @Param("groupId", "Payment group identifier to fetch an info")
  public function getGroupInfo(account : Account, groupId : String) : PaymentGroupInfo
    
  /**
   * Sets a payment instrument to a target payment group.
   */
  @Param("account", "Account to set payment payment instrument")
  @Param("groupId", "Payment group identifier to configure")
  @Param("instrument", "Payment instrument description")
  public function setAutomaticPaymentInstrument(account : Account, groupId : String, instrument : PaymentInstrumentDTO)

  /**
   * Returns ID to which this payment instrument belongs.
   */
  @Param("invoice", "Invoice to get a payment group ID for")
  @Returns("Group identifier for the invoice")
  public function getOwningGroupId(invoice : Invoice) : String
}
