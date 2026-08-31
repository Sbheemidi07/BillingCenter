package edge.capabilities.billing

uses edge.capabilities.authorization.IEdgeAuthorizationPlugin
uses edge.capabilities.billing.plugin.IPaymentGroupPlugin
uses edge.capabilities.helpers.AccountUtil
uses edge.capabilities.billing.dto.AccountBillingSummaryDTO
uses edge.capabilities.billing.dto.PaymentDTO
uses edge.di.annotations.InjectableNode
uses edge.jsonrpc.annotation.JsonRpcMethod
uses edge.jsonrpc.AbstractRpcHandler
uses edge.capabilities.billing.plugin.IInvoiceSummaryPlugin
uses edge.capabilities.billing.plugin.IInvoicePlugin
uses edge.capabilities.currency.dto.AmountDTO
uses edge.capabilities.billing.dto.PolicyBillingSummaryDTO
uses edge.capabilities.billing.plugin.IGatewayInvoicePlugin
uses edge.security.EffectiveUserProvider
uses gw.search.PolicySearchCriteria
uses edge.capabilities.billing.plugin.IGatewayProducerCodeRetrievalPlugin
uses edge.security.authorization.exception.AuthorizationException
uses edge.capabilities.billing.dto.BillingInfoDTO
uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses edge.PlatformSupport.Bundle
uses edge.capabilities.billing.dto.PaymentGroupDetailsDTO
uses edge.capabilities.billing.plugin.PaymentGroupInfo

class GatewayBillingHandler extends AbstractRpcHandler {

  private var _paymentGroupPlugin: IPaymentGroupPlugin
  private var _invoiceSummaryPlugin: IInvoiceSummaryPlugin
  private var _invoicePlugin: IInvoicePlugin
  private var _gatewayInvoicePlugin: IGatewayInvoicePlugin
  private var _userProvider: EffectiveUserProvider as readonly UserProvider
  private var _edgeAuthorizationPlugin : IEdgeAuthorizationPlugin

  @InjectableNode
  @Param("paymentGroupPlugin", "Plugin for dealing with invoice (and payment) groups like invoice streams")
  @Param("invoiceSummaryPlugin", "Invoice summary plugin (used to present short information about invoice)")
  @Param("invoicePlugin", "Invoice plugin (used to present detailed information about invoice)")
  @Param("anGatewayInvoicePlugin", "Invoice plugin (used to present detailed information about invoice)")
  @Param("aUserProvider", "Used to retrieve the effective user")
  @Param("anEdgeAuthorizationPlugin", "Authorization plugin used to check a users permission to access an entity from PolicyCenter")
  construct(
      paymentGroupPlugin: IPaymentGroupPlugin,
      invoiceSummaryPlugin: IInvoiceSummaryPlugin,
      invoicePlugin: IInvoicePlugin,
      anGatewayInvoicePlugin: IGatewayInvoicePlugin,
      aUserProvider: EffectiveUserProvider,
      anEdgeAuthorizatinPlugin: IEdgeAuthorizationPlugin) {
    this._paymentGroupPlugin = paymentGroupPlugin
    this._invoiceSummaryPlugin = invoiceSummaryPlugin
    this._invoicePlugin = invoicePlugin
    this._userProvider = aUserProvider
    this._gatewayInvoicePlugin = anGatewayInvoicePlugin
    this._edgeAuthorizationPlugin = anEdgeAuthorizatinPlugin
  }

  /**
   * Retrieves information about a payment group for the current effective account.
   *
   * <dl>
   *   <dt>Calls:</dt>
   *   <dd><code>IPaymentGroupPlugin#getGroupInfo(Account, String)</code> - to get the information for the group</dd>
   * </dl>
   *
   * @param   anAccountNumber The unique identifier for the account
   * @param   groupId The unique identifier for the payment group
   * @returns details of the payment group
   */
  @JsonRpcMethod
  public function getPaymentGroupPaymentInformation(anAccountNumber: String, groupId: String): PaymentGroupDetailsDTO {
    if (!_edgeAuthorizationPlugin.isAuthorizedForAccountNumber(anAccountNumber)) {
      throw new AuthorizationException(){:Message = "User is not authorized to access account"}
    }
    final var account = AccountUtil.getAccountByAccountNumber(anAccountNumber)
    final var group = _paymentGroupPlugin.getGroupInfo(account, groupId)

    return paymentLineToDTO(group)
  }

  /**
   * Sets information for a payment group for the current effective account.
   *
   * <dl>
   *   <dt>Calls:</dt>
   *   <dd><code>IPaymentGroupPlugin#setAutomaticPaymentInstrument(Account, String, PaymentInstrumentDTO)</code> - to set the information for the group</dd>
   * </dl>
   *
   * @param   anAccountNumber The unique identifier for the account
   * @param   groupId The unique identifier for the payment group
   * @param   instrument The details to be set in the payment group
   */
  @JsonRpcMethod
  public function setPaymentGroupPaymentInformation(anAccountNumber: String, groupId: String, instrument: PaymentInstrumentDTO) {
    if (!_edgeAuthorizationPlugin.isAuthorizedForAccountNumber(anAccountNumber)) {
      throw new AuthorizationException(){:Message = "User is not authorized to access account"}
    }
    final var account = AccountUtil.getAccountByAccountNumber(anAccountNumber)
    Bundle.transaction(\bundle -> {
      final var bundledAccount = bundle.add(account)
      _paymentGroupPlugin.setAutomaticPaymentInstrument(bundledAccount, groupId, instrument)
    })
  }

  @JsonRpcMethod
  public function getAccountBillingSummary(accountNumber: String): AccountBillingSummaryDTO {
    if (!_edgeAuthorizationPlugin.isAuthorizedForAccountNumber(accountNumber)) {
      throw new AuthorizationException(){:Message = "User is not authorized to access account"}
    }
    final var account = AccountUtil.getAccountByAccountNumber(accountNumber)
    final var eligibleInvoices = _gatewayInvoicePlugin.getAccountInvoices(account).toTypedArray()

    return makeAccountBillingSummary(account, eligibleInvoices)
  }

  /**
   * Creates a new summary for the account.
   */
  private function makeAccountBillingSummary(account: Account, invoicesForProducerCodes: AccountInvoice[]): AccountBillingSummaryDTO {
    final var result = new AccountBillingSummaryDTO()

    final var manualPayGroups = _paymentGroupPlugin.getPaymentGroups(account)
        .where(\i -> i.PaymentInstrumentSummary == null)
        .map(\i -> i.InternalId).toSet()

    final var activeInvoices = account.CompletedInvoices.where(\invoice -> !invoice.Paid)
    final var eligibleInvoices = activeInvoices
        .where(\i -> manualPayGroups.contains(_paymentGroupPlugin.getOwningGroupId(i)))
        .intersect(invoicesForProducerCodes)

    result.ActiveInvoices = eligibleInvoices.map(\invoice -> _invoicePlugin.toDTO(invoice)).toTypedArray()
    result.NextInvoice = account.NextPlannedInvoice == null ? null : _invoicePlugin.toDTO(account.NextPlannedInvoice)
    result.ManualPayPaymentGroups = manualPayGroups.toTypedArray()

    final var lastPaymentsSpec = PlatformHelper.getLatestPayment(account)
    if (lastPaymentsSpec != null) {
      result.LastPayment = new PaymentDTO()
      result.LastPayment.PaymentDate = lastPaymentsSpec.TransactionDate
      result.LastPayment.Amount = AmountDTO.fromMonetaryAmount(lastPaymentsSpec.Amount)
    }

    return result
  }

  @JsonRpcMethod
  public function getPolicyBillingSummary(policyNumber: String): PolicyBillingSummaryDTO {
    return Bundle.resolveInTransaction(\bundle -> {
      final var policySearch = PolicySearchCriteria.searchPoliciesByNumber(policyNumber)

      if (policySearch == null) {
        return new PolicyBillingSummaryDTO()
      }

      var policy = bundle.add(policySearch.Policy)
      if(_edgeAuthorizationPlugin.isAuthorizedOnPolicy(policy.LatestPolicyPeriod.PolicyNumber)) {

        return makePolicyPeriodBillingSummary(policy.LatestPolicyPeriod)
      } else {

        throw new AuthorizationException(){
            : Message = "Can't access Policy ${policy.LatestPolicyPeriod.PolicyNumber}"}
      }
    })
  }

  /**
   * Creates a new billing summary for a policy.
   */
  function makePolicyPeriodBillingSummary(policyPeriod: PolicyPeriod): PolicyBillingSummaryDTO {
    final var result = new PolicyBillingSummaryDTO()
    final var unpaidInvoices = policyPeriod.Invoices.where(\invoice -> !invoice.Paid)

    result.UnpaidInvoices = unpaidInvoices.map(\invoice -> _invoicePlugin.toDTO(invoice)).toTypedArray()

    return result
  }

  /**
   * Gets billing details for the current effective account.
   *
   * <dl>
   *   <dt>Calls:</dt>
   *   <dd><code>IPaymentGroupPlugin#getPaymentGroups(Account)</code> - to get the payment groups for the account</dd>
   * </dl>
   *
   * @returns billing details for the current effective account
   */
  @JsonRpcMethod
  public function getAccountBillingDetails(anAccountNumber: String): BillingInfoDTO {
    if (!_edgeAuthorizationPlugin.isAuthorizedForAccountNumber(anAccountNumber)) {
      throw new AuthorizationException(){:Message = "User is not authorized to access account"}
    }
    final var account = AccountUtil.getAccountByAccountNumber(anAccountNumber)
    final var result = new BillingInfoDTO()
    final var paymentLines = _gatewayInvoicePlugin.getPaymentGroups(account)
    result.PaymentGroups = paymentLines.map(\line -> paymentLineToDTO(line))

    return result
  }

  private function paymentLineToDTO(line: PaymentGroupInfo): PaymentGroupDetailsDTO {
    final var result = new PaymentGroupDetailsDTO()

    final var policies = line.Invoices*.InvoiceItems.map(\invoiceItem -> invoiceItem.PolicyPeriod.PolicyNumber).toSet()
    policies.remove(null)


    result.InternalId = line.InternalId
    result.DisplayName = line.DisplayName
    result.RelatedPolicies = policies.toTypedArray()
    result.InvoiceSummary = line.Invoices.map(\invoice -> _invoiceSummaryPlugin.summarizeInvoice(invoice))
    result.InvoiceSummary.sortBy(\invoice -> invoice.DueDate)
    result.ScheduleTerms = line.ScheduleTerms
    result.PaymentInstrumentSummary = line.PaymentInstrumentSummary

    return result
  }
}
