package edge.capabilities.billing

uses edge.PlatformSupport.Logger
uses edge.capabilities.account.plugin.IAccountPlugin
uses edge.capabilities.billing.dto.AccountInvoiceStreamsDTO
uses edge.capabilities.billing.dto.PolicyPaymentScheduleDTO
uses edge.capabilities.billing.dto.AccountBillingSummaryDTO
uses edge.capabilities.billing.dto.InvoiceStreamDTO
uses edge.capabilities.billing.dto.PaymentGroupDetailsDTO
uses edge.capabilities.billing.dto.BillingInfoDTO
uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses edge.capabilities.billing.dto.PaymentDTO
uses edge.capabilities.billing.dto.PolicyBillingSummaryDTO
uses edge.capabilities.billing.dto.InvoiceDTO
uses edge.capabilities.billing.dto.BillingTypeDTO
uses edge.capabilities.billing.plugin.IInvoiceItemPlugin
uses edge.capabilities.billing.plugin.IPaymentGroupPlugin
uses edge.capabilities.billing.plugin.PaymentGroupInfo
uses edge.capabilities.helpers.AccountUtil
uses edge.doc.ApidocAvailableSince
uses edge.doc.ApidocMethodDescription
uses edge.jsonrpc.AbstractRpcHandler
uses edge.di.annotations.InjectableNode
uses edge.jsonrpc.annotation.JsonRpcMethod
uses edge.capabilities.billing.plugin.IInvoiceSummaryPlugin
uses edge.capabilities.billing.plugin.IInvoicePlugin
uses edge.capabilities.currency.dto.AmountDTO
uses edge.security.EffectiveUserProvider
uses edge.PlatformSupport.Bundle
uses java.lang.Integer
uses java.util.Date
uses edge.util.helper.BillingUtil
uses org.apache.commons.lang.ArrayUtils

class BillingHandler extends AbstractRpcHandler {

  private static final var LOGGER = new Logger(BillingHandler.Type.QName)

  var _paymentGroupPlugin: IPaymentGroupPlugin
  var _accountPlugin: IAccountPlugin
  var _invoiceSummaryPlugin: IInvoiceSummaryPlugin
  var _invoicePlugin: IInvoicePlugin
  var _invoiceItemPlugin : IInvoiceItemPlugin
  var _userProvider: EffectiveUserProvider as readonly UserProvider

  @InjectableNode
  @Param("paymentGroupPlugin", "Plugin for dealing with invoice (and payment) groups like invoice streams")
  @Param("invoiceSummaryPlugin", "Invoice summary plugin (used to present short information about invoice)")
  @Param("invoicePlugin", "Invoice plugin (used to present detailed information about invoice)")
  construct(
      paymentGroupPlugin: IPaymentGroupPlugin,
      accountPlugin: IAccountPlugin,
      invoiceSummaryPlugin: IInvoiceSummaryPlugin,
      invoicePlugin: IInvoicePlugin,
      invoiceItemPlugin: IInvoiceItemPlugin,
      aUserProvider: EffectiveUserProvider) {
    this._paymentGroupPlugin = paymentGroupPlugin
    this._accountPlugin = accountPlugin
    this._invoiceSummaryPlugin = invoiceSummaryPlugin
    this._invoicePlugin = invoicePlugin
    this._invoiceItemPlugin = invoiceItemPlugin
    this._userProvider = aUserProvider
  }

  /**
   * Retrieves small portion of the information about all invoice streams on the current effective account.
   *
   *
   * @returns details of the invoice streams on the account
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Retrieves small portion of the information about all invoice streams on the current effective account. Since 9.0 supports multi account users.")
  @ApidocAvailableSince("5.0")
  public function getAccountInvoiceStreamInformation() : AccountInvoiceStreamsDTO {
    final var accounts = AccountUtil.getAssociatedAccounts(_userProvider.EffectiveUser)
    final var invoiceStreams = {}
    final var result = new AccountInvoiceStreamsDTO()
    result.AccountLevelBilling = false

    for (account in accounts) {
      if (BillingUtil.isUsingAccountLevelBilling(account)) {
        if (accounts.size() > 1) {
          LOGGER.logWarn("Skipping account '${account.AccountNumber}' in a multi account user scenario, because it has account level billing")
        } else {
          invoiceStreams.addAll(accountLevelInvoiceStreamsToDTO(account.InvoiceStreams).toList())
          result.AccountLevelBilling = true
        }
      } else {
        invoiceStreams.addAll(policyLevelInvoiceStreamsToDTO(account.InvoiceStreams).toList())
      }
    }

    result.InvoiceStreams = invoiceStreams.toArray(new InvoiceStreamDTO[invoiceStreams.size()])

    return result
  }

  /**
   * Retrieves information about a payment group for the current effective account.
   *
   * <dl>
   *   <dt>Calls:</dt>
   *   <dd><code>IPaymentGroupPlugin#getGroupInfo(Account, String)</code> - to get the information for the group</dd>
   * </dl>
   *
   * @param   groupId The unique identifier for the payment group
   * @returns details of the payment group
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Retrieves information about a payment group for the current effective account.")
  @ApidocAvailableSince("5.0")
  public function getPaymentGroupPaymentInformation(groupId: String): PaymentGroupDetailsDTO {
    final var account = AccountUtil.getUniqueAccount(_userProvider.EffectiveUser)
    final var group = _paymentGroupPlugin.getGroupInfo(account, groupId)

    return paymentLineToDTO(group, _invoiceSummaryPlugin)
  }

  /**
   * Sets information for a payment group for the current effective account.
   *
   * <dl>
   *   <dt>Calls:</dt>
   *   <dd><code>IPaymentGroupPlugin#setAutomaticPaymentInstrument(Account, String, PaymentInstrumentDTO)</code> - to set the information for the group</dd>
   * </dl>
   *
   * @param   groupId The unique identifier for the payment group
   * @param   instrument The details to be set in the payment group
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Sets information for a payment group for the current effective account. Since 9.0 supports multi account users.")
  @ApidocAvailableSince("5.0")
  public function setPaymentGroupPaymentInformation(groupId: String, instrument: PaymentInstrumentDTO) {
    final var invoiceStream = _paymentGroupPlugin.getStreamById(groupId)
    final var account = getAccountForInvoiceStream(invoiceStream)

    AccountUtil.verifyAccountForEffectiveUser(_userProvider.EffectiveUser, account)

    Bundle.transaction(\bundle -> {
      final var bundledAccount = bundle.add(account)
      _paymentGroupPlugin.setAutomaticPaymentInstrument(bundledAccount, groupId, instrument)
    })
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
  @ApidocMethodDescription("Gets billing details for the current effective account.")
  @ApidocAvailableSince("5.0")
  public function getAccountBillingDetails(): BillingInfoDTO {
    final var account = AccountUtil.getUniqueAccount(_userProvider.EffectiveUser)
    final var result = new BillingInfoDTO()

    final var paymentLines = _paymentGroupPlugin.getPaymentGroups(account)
    result.PaymentGroups = paymentLines.map(\line -> paymentLineToDTO(line, _invoiceSummaryPlugin))
    return result
  }

  /**
   * Gets invoice stream related to the current effective account.
   *
   * <dl>
   *   <dt>Calls:</dt>
   *   <dd><code>IPaymentGroupPlugin#getInvoiceStreamDetails(Account, InvoiceStreamPublicId)</code> - to get the invoice stream details</dd>
   * </dl>
   *
   * @returns invoice stream related to the current account
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Gets invoice stream related to the current effective account. Since 9.0 supports multi account users.")
  @ApidocAvailableSince("5.0")
  public function getInvoiceStreamDetails(invoiceStreamId: String): PaymentGroupDetailsDTO {
    final var invoiceStream = _paymentGroupPlugin.getStreamById(invoiceStreamId)

    AccountUtil.verifyAccountForEffectiveUser(_userProvider.EffectiveUser, getAccountForInvoiceStream(invoiceStream))

    return paymentLineToDTO(_paymentGroupPlugin.streamToGroupWithAllInvoices(invoiceStream), _invoiceSummaryPlugin)
  }

  /**
   * Gets a summary of the billing details for the current effective account.
   *
   * @returns a summary of the billing details for the current effective account
   *
   * @since   4.0
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Gets a summary of the billing details for the current effective account.")
  @ApidocAvailableSince("4.0")
  public function getAccountBillingSummary(): AccountBillingSummaryDTO {
    final var accounts = AccountUtil.getAssociatedAccounts(_userProvider.EffectiveUser)
    return aggregateAccountBillingSummaries(accounts)
  }

  /**
   * Gets the invoice delivery method for the current effective account.
   *
   * @returns a string representing the invoice delivery method (.e.g "mail")
   *
   * @since   4.0
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Gets the invoice delivery method for the current effective account.")
  @ApidocAvailableSince("4.0")
  public function getInvoiceDeliveryMethod(): String {
    final var account = AccountUtil.getUniqueAccount(_userProvider.EffectiveUser)
    if (account.InvoiceDeliveryType == InvoiceDeliveryMethod.TC_MAIL) {
      return "mail";
    } else {
      return "paperless";
    }
  }

  /**
   * Gets the invoice delivery method for all associated accounts.
   *
   * @returns list of objects containing account numbers and associated strings representing the invoice delivery method (.e.g "mail")
   *
   * @since   10.0
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Gets the invoice delivery method for the current effective account.")
  @ApidocAvailableSince("10.0")
  public function getInvoiceDeliveryMethods(): List<BillingTypeDTO> {
    var accounts = AccountUtil.getAssociatedAccounts(_userProvider.EffectiveUser)
    return accounts.map(\account ->  {
      var billingTypeDTO = new BillingTypeDTO()
      billingTypeDTO.AccountNumber = account.AccountNumber
      billingTypeDTO.InvoiceDeliveryType = account.InvoiceDeliveryType == InvoiceDeliveryMethod.TC_MAIL ? "mail" : "paperless"
      return billingTypeDTO
    })
  }

  /**
   * Sets the current invoice delivery method for the current effective account.
   *
   * @returns true if the invoice delivery method was set or false if it could not be set
   *
   * @since   4.0
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Sets the current invoice delivery method for the current effective account.")
  @ApidocAvailableSince("4.0")
  public function setInvoiceDeliveryMethod(newMethod: String): boolean {
    var account = AccountUtil.getUniqueAccount(_userProvider.EffectiveUser)
    return _accountPlugin.updateInvoiceDeliveryMethod(account, newMethod)
  }

  /**
   * Sets the current invoice delivery method for the given account.
   *
   * @returns true if the invoice delivery method was set or false if it could not be set
   *
   * @since   10.0
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Sets the current invoice delivery method for selected account effective account.")
  @ApidocAvailableSince("10.0")
  public function setInvoiceDeliveryMethodForAccount(newMethod: String, accountNumber: String): boolean {
    var account = AccountUtil.getAccountByAccountNumber(accountNumber)
    AccountUtil.verifyAccountForEffectiveUser(_userProvider.EffectiveUser, account)
    return _accountPlugin.updateInvoiceDeliveryMethod(account, newMethod)
  }

  /**
   * Gets a summary of the policy billing details for the current effective account.
   *
   * @returns a summary of the policy billing details for the current effective account
   *
   * @since   4.0
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Gets a summary of the policy billing details for the current effective account.")
  @ApidocAvailableSince("4.0")
  public function getPolicyBillingSummary(policyNumber: String): PolicyBillingSummaryDTO {
    final var accounts = AccountUtil.getAssociatedAccounts(_userProvider.EffectiveUser)
    var policy = accounts*.Policies.firstWhere(\policy -> (policy.LatestPolicyPeriod.PolicyNumber == policyNumber))

    if (policy == null) {
      return new PolicyBillingSummaryDTO()
    }

    return makePolicyPeriodBillingSummary(policy.LatestPolicyPeriod)
  }

  /**
   * Gets the payment schedule for a policy extending back a certain number of months.
   *
   * @returns a DTO containing all the invoice items for a policy extending back the specified number of months
   *
   * @param policyNumber The policy for which a payment schedule is required
   * @param months The number of previous months to be included in the schedule
   */
  @JsonRpcMethod
  @ApidocMethodDescription("Gets the payment schedule for a policy extending back a certain number of months.")
  @ApidocAvailableSince("5.0")
  public function getPolicyPaymentSchedule(policyNumber: String, months: Integer): PolicyPaymentScheduleDTO {
    final var account = AccountUtil.getUniqueAccount(_userProvider.EffectiveUser)
    var policy = account.Policies.firstWhere(\policy -> (policy.LatestPolicyPeriod.PolicyNumber == policyNumber))

    if (policy == null) {
      return new PolicyPaymentScheduleDTO()
    }

    return populatePolicyPaymentSchedule(policy.LatestPolicyPeriod, months)
  }

  private function getAccountForInvoiceStream(invoiceStream : InvoiceStream) : Account {
    return invoiceStream.InvoicePayer.Account ? invoiceStream.InvoicePayer as Account : null
  }

  /**
   * Creates a new billing summary for all the given accounts
   */
  private function aggregateAccountBillingSummaries(accounts : List<Account>): AccountBillingSummaryDTO {
    final var billingSummary = new AccountBillingSummaryDTO()
    accounts.each(\account -> {
      var manualPayGroups = _paymentGroupPlugin.getPaymentGroups(account)
          .where(\i -> i.PaymentInstrumentSummary == null)
          .map(\i -> i.InternalId).toSet()
      var eligibleInvoices = account.CompletedInvoices
          .where(\invoice -> !invoice.Paid)
          .where(\i -> manualPayGroups.contains(_paymentGroupPlugin.getOwningGroupId(i)))

      billingSummary.ActiveInvoices = ArrayUtils.addAll(billingSummary.ActiveInvoices, eligibleInvoices.map(\invoice -> _invoicePlugin.toDTO(invoice))) as InvoiceDTO[]
      billingSummary.NextInvoice = lookupNextInvoice(account, billingSummary)
      billingSummary.LastPayment = lookupLastPayment(account, billingSummary)
      billingSummary.ManualPayPaymentGroups = ArrayUtils.addAll(billingSummary.ManualPayPaymentGroups, manualPayGroups.toTypedArray()) as String[]
    })
    return billingSummary
  }

  private function lookupNextInvoice(account: Account, billingSummary: AccountBillingSummaryDTO): InvoiceDTO {
    if (account.NextPlannedInvoice != null && (billingSummary.NextInvoice == null || billingSummary.NextInvoice.DueDate.after(account.NextPlannedInvoice.DueDate))) {
      return _invoicePlugin.toDTO(account.NextPlannedInvoice)
    }
    return billingSummary.NextInvoice
  }

  private function lookupLastPayment(account: Account, billingSummary: AccountBillingSummaryDTO): PaymentDTO {
    var accountLastPayment = PlatformHelper.getLatestPayment(account)
    if (accountLastPayment != null && (billingSummary.LastPayment == null || billingSummary.LastPayment.PaymentDate.before(accountLastPayment.TransactionDate))) {
      var result = new PaymentDTO()
      result.PaymentDate = accountLastPayment.TransactionDate
      result.Amount = AmountDTO.fromMonetaryAmount(accountLastPayment.Amount)
      return result
    }
    return billingSummary.LastPayment
  }

  /**
   * Creates a new billing summary for a policy.
   */
  private function makePolicyPeriodBillingSummary(policyPeriod: PolicyPeriod): PolicyBillingSummaryDTO {
    final var result = new PolicyBillingSummaryDTO()
    final var unpaidInvoices = policyPeriod.Invoices.where(\invoice -> !invoice.Paid)

    result.UnpaidInvoices = unpaidInvoices.map(\invoice -> _invoicePlugin.toDTO(invoice)).toTypedArray()

    return result
  }

  /**
   * Populates the payment schedule for a policy period into a DTO. Includes previous months as defined by the argument.
   */
  private function populatePolicyPaymentSchedule(policyPeriod: PolicyPeriod, months: Integer): PolicyPaymentScheduleDTO {
    final var result = new PolicyPaymentScheduleDTO()

    result.TotalValue = AmountDTO.fromMonetaryAmount(policyPeriod.TotalValue)
    result.PaidAmount = AmountDTO.fromMonetaryAmount(policyPeriod.PaidAmount)
    result.Balance = AmountDTO.fromMonetaryAmount(policyPeriod.RemainingBalance)

    result.InvoiceItems = policyPeriod.getInvoiceItems()
        .where(\elt -> elt.EventDate.after(Date.CurrentDate.addMonths(-months)))
        .map(\invoiceItem -> _invoiceItemPlugin.toDTO(invoiceItem))

    return result
  }

  private function accountLevelInvoiceStreamsToDTO(streams : InvoiceStream[]) : InvoiceStreamDTO[] {
    return streams
        .where(\stream -> !stream.PolicyLevelStream)
        .map(\stream ->
            new InvoiceStreamDTO() {
              :InternalId = stream.PublicID,
              :Label = stream.Periodicity.Code
            })
  }

  private function policyLevelInvoiceStreamsToDTO(streams : InvoiceStream[]) : InvoiceStreamDTO[] {
    return streams
        .where(\stream -> stream.PolicyLevelStream)
        .map(\stream ->
            new InvoiceStreamDTO() {
              :InternalId = stream.PublicID,
              :Label = stream.Policy.LatestPolicyPeriod.PolicyNumber,
              :LOB = stream.Policy.LOBCode.DisplayName,
              :LOBCode = stream.Policy.LOBCode.Code
            })
  }

  private function paymentLineToDTO(line: PaymentGroupInfo, invoiceSummaryPlugin : IInvoiceSummaryPlugin): PaymentGroupDetailsDTO {
    final var policies = line.Invoices*.InvoiceItems.map(\invoiceItem -> invoiceItem.PolicyPeriod.PolicyNumber).toSet()
    policies.remove(null)

    return new PaymentGroupDetailsDTO() {
      :InternalId = line.InternalId,
      :DisplayName = line.DisplayName,
      :RelatedPolicies = policies.toTypedArray(),
      :InvoiceSummary = line.Invoices.map(\invoice -> invoiceSummaryPlugin.summarizeInvoice(invoice)).sortBy(\invoice -> invoice.DueDate),
      :ScheduleTerms = line.ScheduleTerms,
      :PaymentInstrumentSummary = line.PaymentInstrumentSummary,
      :PaymentInstrument = line.PaymentInstrument,
      :TotalValue = AmountDTO.fromMonetaryAmount(line.TotalValue),
      :PaidAmount = AmountDTO.fromMonetaryAmount(line.PaidAmount),
      :Balance = AmountDTO.fromMonetaryAmount(line.Balance),
      :Periodicity = line.Periodicity
    }
  }
}
