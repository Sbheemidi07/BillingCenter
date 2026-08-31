package edge.capabilities.billing.plugin
uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses edge.capabilities.billing.dto.PaymentInstrumentSummaryDTO
uses entity.Invoice
uses java.lang.String
uses edge.capabilities.billing.dto.ScheduleTermDTO
uses gw.pl.currency.MonetaryAmount

/**
 * Payment group descriptor. This group provides an abstraction level between
 * actual payment group implementation and AMP portal. Implementation may use
 * OOB invoice streams, policy-level invoice streams, policy groups or even
 * account-level groups. All these can be expressed as payment groups.
 */
class PaymentGroupInfo {
  /**
   * Plugin-specific payment group identifier. This inentifier should uniquely
   * identify this payment group.
   */
  private var _internalId : String as InternalId

  /**
   * User-friendly name of this payment group. This name should be unique to allow
   * user distinguisd different payment groups.
   */
  private var _displayName : String as DisplayName

  /**
   * Invoices belonging to this group. This invoice items contains _all_ invoices
   * except fully paid (and closed). It means that it should include at least due,
   * billed and planned invoices.
   */
  private var _invoices : Invoice[] as Invoices

  /**
   * Schedule terms for this payment group. Contains terms for all the payments in
   * this payment group. It also can contain one-time payments represented by
   * schedule terms with periodicity set to "once".
   */
  private var _scheduleTerms : ScheduleTermDTO[] as ScheduleTerms;

  /**
   * Summary about used payment instrument. This info can be used
   * for the display to user, so be carefull and do not expose
   * any sensitive details (like credit card numbers) using this instrument.
   */
  private var _paymentInstrumentSummary : PaymentInstrumentSummaryDTO as PaymentInstrumentSummary

  /**
   * Full payment instrument.
   */
  private var _paymentInstrument : PaymentInstrumentDTO as PaymentInstrument

  /**
   * Total value to be paid on the policy
   */
  private var _totalValue : MonetaryAmount as TotalValue

  /**
   * Amount paid on the policy to date
   */
  private var _paidAmount : MonetaryAmount as PaidAmount

  /**
   * Amount remaining to be paid on the policy
   */
  private var _balance : MonetaryAmount as Balance

  /**
   * Periodicity of Invoice Stream
   */
  private var _periodicity : String as Periodicity


}
