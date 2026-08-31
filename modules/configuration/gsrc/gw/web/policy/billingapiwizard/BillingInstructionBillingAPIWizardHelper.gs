package gw.web.policy.billingapiwizard

uses gw.api.database.IQueryBeanResult
uses gw.api.domain.accounting.ChargePatternKey
uses gw.api.domain.invoice.InvoicePayer
uses gw.api.domain.invoice.InvoiceStreams
uses gw.api.locale.DisplayKey
uses gw.api.util.DisplayableException
uses gw.api.web.account.AccountUtil
uses gw.api.web.plan.PlanUtil
uses gw.api.web.plan.PaymentPlans
uses gw.api.web.producer.ProducerCodeRoleUtil
uses gw.api.webservice.exception.AlreadyExecutedException
uses gw.webservice.policycenter.bc5080.BillingAPI
uses gw.xsd.w3c.xmlschema.types.complex.AnyType

/**
 * A utility class for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
abstract class BillingInstructionBillingAPIWizardHelper {

  var _account : Account as readonly Account // main account that owns all splinters

  var _currency : Currency as Currency // default/primary settlement currency for this policy
  var _policyNumber : String as PolicyNumber
  var _termNumber : Integer as TermNumber
  var _pcPolicyPublicID: String as PCPolicyPublicID
  var _producersReference : String as ProducersReference
  var _dba : String as DBA
  var _cedant : Producer as Cedant
  var _cedantCode : ProducerCode as CedantCode
  var _policyPerEffDate : Date as PolicyPerEffDate
  var _policyPerExpirDate : Date as PolicyPerExpirDate
  var _editEffectiveDate : Date as EditEffectiveDate
  var _description : String as Description
  var _lobCode : LOBCode as LOBCode
  var _originalCurrency : Currency as OriginalCurrency
  var _assignedRisk : Boolean as AssignedRisk = false
  var _riskJurisdiction : Jurisdiction as RiskJurisdiction
  var _uwCompany : UWCompany as UWCompany
  var _securityZone : SecurityZone as SecurityZone
  var _requireFinalAudit : Boolean as RequireFinalAudit = false
  var _billingMethod : PolicyPeriodBillingMethod as BillingMethod = PolicyPeriodBillingMethod.TC_DIRECTBILL
  var _policyPaymentPlan : PaymentPlan as PolicyPaymentPlan
  var _DelinquencyPlan : DelinquencyPlan as DelinquencyPlan
  var _underwriter : String as Underwriter
  var _overridingPayerAccount : Account as OverridingPayerAccount
  var _overridingInvoiceStream : InvoiceStream as OverridingInvoiceStream
  var _payerAccountChanged : Boolean = false
  var _invoiceStreamChanged : Boolean = false
  var _producerCodeRoleEntries : ProducerCodeRoleEntry[]as ProducerCodeRoleEntries
  var _contactsAndRoles : HashMap<Contact, ArrayList<PolicyPeriodRole>> as ContactsAndRoles = new HashMap<Contact, ArrayList<PolicyPeriodRole>>()
  var _chargeInitializers : ArrayList<ChargeInitializerBillingAPIWizardHelper> as readonly ChargeInitializers = new ArrayList<ChargeInitializerBillingAPIWizardHelper>()
  var _chargeCurrencies : Set<Currency> as ChargeCurrencies
  var _primaryCurrenciesDefined : Boolean as PrimaryCurrenciesDefined = false
  var _newlyAddedCurrencies : Set<Currency> as NewlyAddedCurrencies

  construct(account : Account) {
    _account = account
    _currency = account.Currency
    _originalCurrency = account.Currency
    _policyPerEffDate = Date.Today
    _policyPerExpirDate = _policyPerEffDate.addYears(1)
    _chargeCurrencies = new HashSet<Currency>()
    _newlyAddedCurrencies = new HashSet<Currency>()
    var paymentPlans = RelatedPaymentPlans
    if (paymentPlans.Count == 1) _policyPaymentPlan = paymentPlans.FirstResult
    _producerCodeRoleEntries = ProducerCodeRoleUtil.createProducerCodeRoleEntriesForAllPolicyRoles(account)
  }

  property get Contacts() : Contact[] {
    return _contactsAndRoles.Keys.toTypedArray()
  }

  property set Contacts(contacts : Contact[]) {
    for (contact in contacts) {
      addToContacts(contact)
    }
  }

  property get RelatedPaymentPlans() : IQueryBeanResult<PaymentPlan> {
    if (_billingMethod == PolicyPeriodBillingMethod.TC_LISTBILL and _overridingPayerAccount != null) {
      return PaymentPlans.findEligibleVisiblePaymentPlansOnAccount(_overridingPayerAccount)
    }
    return PaymentPlans.findEligibleVisiblePaymentPlans(_currency)
  }

  property set OverridingPayerAccount(account : Account) {
    if (_overridingPayerAccount != account) {
      _overridingPayerAccount = account
      _payerAccountChanged = true
      OverridingInvoiceStream = null
    }
  }

  property set OverridingInvoiceStream(invoiceStream : InvoiceStream) {
    if (_overridingInvoiceStream != invoiceStream) {
      _overridingInvoiceStream = invoiceStream
      _invoiceStreamChanged = true
    }
  }

  property get DefaultPayer() : InvoicePayer {
    if (_overridingPayerAccount != null) {
      return _overridingPayerAccount
    }
    return _account
  }

  property get PrimaryNamedInsured() : Contact {
    var contact : Contact
    _contactsAndRoles.eachKeyAndValue(\k, val -> {
      if (val.contains(PolicyPeriodRole.TC_PRIMARYINSURED)) {
        contact = k
      }
    })
    return contact
  }

  function addToContacts(contact : Contact) {
    _contactsAndRoles.put(contact, new ArrayList<typekey.PolicyPeriodRole>())
  }

  function removeFromContacts(contact : Contact) {
    _contactsAndRoles.remove(contact)
  }

  function getRolesForContactForDisplay(contact : Contact) : String {
    return org.apache.commons.lang.StringUtils.join(getRolesForContact(contact).toTypedArray())
  }

  function getRolesForContact(contact : Contact) : ArrayList<PolicyPeriodRole> {
    return _contactsAndRoles.get(contact)
  }

  function addRoleToContact(contact : Contact, role : PolicyPeriodRole) {
    getRolesForContact(contact).add(role)
  }

  function removeRoleFromContact(contact : Contact, role : PolicyPeriodRole) {
    getRolesForContact(contact).remove(role)
  }

  function clearOverridingInvoiceStreamIfIncompatibleWithPaymentPlan() {
    if (!InvoiceStreams.getCompatibleInvoiceStreams(DefaultPayer, _policyPaymentPlan).contains(_overridingInvoiceStream)) {
      _overridingInvoiceStream = null
    }
  }

  function retrieveApplicableDelinquencyPlans() : List<DelinquencyPlan> {
    return PlanUtil.retrieveApplicableDelinquencyPlans(Currency)
  }

  function addInitializer() : ChargeInitializerBillingAPIWizardHelper {
    var initializer = new ChargeInitializerBillingAPIWizardHelper(this)
    initializer.OriginalCurrency = _originalCurrency
    initializer.ChargePattern =  ChargePatternKey.PREMIUM.get()
    initializer.Amount = 0bd.ofCurrency(this._currency)
    _chargeInitializers.add(initializer)

    return initializer
  }

  function removeInitializer(initializer : ChargeInitializerBillingAPIWizardHelper) {
    initializer.BreakdownItems.forEach(\breakdownItem -> breakdownItem.Categories*.remove())
    _chargeInitializers.remove(initializer)
  }

  function beforeCommit() {
    //validateCurrencyUse()
    cleanOriginalCurrencyAmounts()
  }

  private function validateCurrencyUse() {
    if (not _chargeInitializers.hasMatch(\ci -> ci.Currency == _currency))
      throw new DisplayableException(DisplayKey.get("Web.NewPolicyMulticurrencyWizard.Currencies.MatchPolicyError", _currency.DisplayName))
  }

  /**
   * Gets all selected currencies in new policy wizard, currencies are selectable
   * before creating new policy.
   *
   * @return
   */
  property get AddedCurrencies() : Set<Currency> {
    return _chargeCurrencies
  }

  property set ChargeCurrencies(chargeCurrencies : Set<Currency>) {
    _chargeCurrencies.addAll(chargeCurrencies)
    _newlyAddedCurrencies.addAll(AddedCurrencies)
  }

  /**
   * Adds selected currency to list {@see NewPolicyBillingAPIWizardCurrenciesStepScreen.pcf}.
   *
   * @param currency to be added to list
   * @return Currency selected currency
   */
  function addToCurrencies(currency : Currency) : Currency {
    _chargeCurrencies.add(currency)
    _newlyAddedCurrencies.add(currency)
    return currency
  }

  /**
   * Removes already selected currency from list {@see NewPolicyBillingAPIWizardCurrenciesStepScreen.pcf}.
   *
   * @param currency to be removed from list
   */
  function removeFromCurrencies(currency : Currency) {
    _chargeCurrencies.remove(currency)
    _newlyAddedCurrencies.remove(currency)
  }

  /**
   * Gets all curries including original and settlement curries selected in new policy
   * wizard.
   *
   * @return {@link Set<Currency>} set of curries
   */
  property get InvolvedCurrencies() : Set<Currency> {
    var currencies = _chargeCurrencies.copy()
    currencies.add(_currency)
    currencies.add(_originalCurrency)
    return currencies
  }

  private function cleanOriginalCurrencyAmounts() {
    // null amounts may have a currency and hence are 0; this means they have not been defined
    for (charge in _chargeInitializers) {
      if (charge.OrigAmount == 0) charge.OrigAmount = null
    }
  }

  public property get ListBill() : Boolean {
    return this.BillingMethod == PolicyPeriodBillingMethod.TC_LISTBILL
  }

  property get AgencyBill() : boolean {
    return this.BillingMethod == PolicyPeriodBillingMethod.TC_AGENCYBILL
  }

  abstract function buildMessage() : AnyType

  abstract function execute(message : AnyType) : String

  protected function callUpdate<T>(call : block(api : BillingAPI) : T) : T {
    try {
      return call(new BillingAPI())
    } catch (e : AlreadyExecutedException) {
      // already executed, just ignored this call
    }
    return null
  }

  function validatePlansSupported() {
    PlanUtil.validatePlansAreSupported(this.PolicyPaymentPlan, this.DelinquencyPlan, this.InvolvedCurrencies.toTypedArray())
  }

  function checkForOverridingPayerAccountError() : String {
      return AccountUtil.checkForOverridingPayerAccountError(this.Account, this.OverridingPayerAccount, this.BillingMethod,
          this.PolicyPaymentPlan, this.PolicyNumber)
    }

  function autoSelectSoleProducerCode(producerCodeRoleEntry : ProducerCodeRoleEntry) {
    var activeProducerCodes = producerCodeRoleEntry.Producer.ActiveProducerCodes;
    if (activeProducerCodes.length == 1) {
      producerCodeRoleEntry.ProducerCode = activeProducerCodes[0];
    }
  }

  function validatePrimaryProducer(producer : Producer) : String{
    if(not this.AgencyBill){
      return null
    }
    return producer.AgencyBillPlan == null ? DisplayKey.get("Web.NewPolicyDV.InvalidPrimaryProducer") : null
  }

  function maybeResetPaymentPlan() {
    var overridingPayerAccount = this.OverridingPayerAccount
    if (this.ListBill &&
        overridingPayerAccount != null &&
        !overridingPayerAccount.PaymentPlans.contains(this.PolicyPaymentPlan)) {
      this.PolicyPaymentPlan = null
    }
  }

  function validateProducer(producer : Producer, role : PolicyRole) : String {
    if (role == PolicyRole.TC_PRIMARY) {
      return validatePrimaryProducer(producer)
    }
    return null
  }

  property get ChargeBreakdownVisibleForPolicyChangeOrRenewal() : boolean {
    return not (this typeis gw.web.policy.billingapiwizard.PolicyChangeBillingAPIWizardHelper
        or this typeis gw.web.policy.billingapiwizard.RenewalBillingAPIWizardHelper)
  }
}