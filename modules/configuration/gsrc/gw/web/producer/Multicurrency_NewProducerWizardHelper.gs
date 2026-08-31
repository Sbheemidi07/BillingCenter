package gw.web.producer

uses gw.api.locale.DisplayKey
uses gw.api.util.DisplayableException
uses typekey.Currency

/**
 * Helper functionality for multicurrency new producer wizard {@link pcf.Multicurrency_NewProducerWizard}
 */

@Export
class Multicurrency_NewProducerWizardHelper {

  var _producer : Producer

  /**
   * Producer currencies comprises original producer currency and any other currencies
   * that may be added for creating producer splinters.
   */
  var _producerCurrencies : Set<Currency>

  /**
   * Newly added currencies comprises all the currencies which has been added for creating splinters except the main
   * producer currency.
   */
  var _newlyAddedCurrenciesOnly : Set<Currency> as NewlyAddedCurrencies

  public construct(producer : Producer) {
    _producer = producer
    _producerCurrencies = new HashSet<Currency>()
    _newlyAddedCurrenciesOnly = new HashSet<Currency>()
  }

  /**
   * Gets all selected currencies in new producer wizard, currencies are selectable
   * before creating new producer.
   *
   * @return A set of all selected currencies in the the produce wizard which for creating producer splinters
   */
  property get AddedCurrencies() : Set<Currency> {
    return _producerCurrencies
  }

  /**
   * Gets all currencies including original and selected currencies selected in new producer
   * wizard.
   *
   * @return {@link Set<Currency>} set of currencies ensuring that the primary currency is also considered
   */
  property get InvolvedCurrencies() : Set<Currency> {
    var currencies = _producerCurrencies.copy()
    currencies.add(_producer.Currency)
    return currencies
  }

  /**
   * Validates plans and creates the producer splinters
   */
  function createProducerSplinters(){
    validatePlansAreSupported(_producer, _producerCurrencies.toTypedArray())
    createProducerSplintersFromSelectedCurrencies()

  }

  /**
   * Adds selected currency to list {@see NewProducerWizardCurrenciesStepScreen.pcf}.
   *
   * @param currency to be added to list
   * @return Currency selected currency
   */
  function addToCurrencies(currency : Currency) : Currency {
    _producerCurrencies.add(currency)
    _newlyAddedCurrenciesOnly.add(currency)
    return currency
  }

  /**
   * Removes already selected currency from list {@see NewProducerWizardCurrenciesStepScreen.pcf}.
   *
   * @param currency to be removed from list
   */
  function removeFromCurrencies(currency : Currency) {
    _producerCurrencies.remove(currency)
    _newlyAddedCurrenciesOnly.remove(currency)
  }

  /**
   * Validates if plans support all currencies provided
   */
  function validatePlansAreSupported(producer : Producer, currencies : Currency[]) {
    for (cur in currencies) {
      if (producer.AgencyBillPlan != null and not producer.AgencyBillPlan.supportsCurrency(cur)) {
        throw new DisplayableException(DisplayKey.get("Web.Multicurrency.NewProducerWizard.Codes.Error.AgencyPlanNotAvailable"));
      }

      for(producerCode in producer.ProducerCodes){
        if(producer.ProducerCodes.HasElements and not producerCode.CommissionPlan.supportsCurrency(cur)){
          throw new DisplayableException(DisplayKey.get("Web.Multicurrency.NewProducerWizard.Codes.Error.CommissionPlanNotAvailable"));
        }
      }
    }
  }

  /**
   * Creates Producer splinters for the selected currencies in the first step of the New Producer wizard
   * The splinter producer creation are for testing purposes only and the information on the splinter
   * producer gets populated based on the main producer.
   */
  private function createProducerSplintersFromSelectedCurrencies(){
    var bundle = gw.transaction.Transaction.Current
    _producer = bundle.add(_producer)

    for(currency in NewlyAddedCurrencies){
      var splinterProducer : Producer
      splinterProducer = _producer.createSplinterProducerForCurrency(currency)
      splinterProducer.NameKanji = _producer.NameKanji
      var primaryContact = _producer.PrimaryContact.Contact
      final var producerContact = new ProducerContact(bundle)
      producerContact.Contact = primaryContact
      final var contactRole = new ProducerContactRole(bundle)
      contactRole.Role = TC_PRIMARY
      producerContact.addToRoles(contactRole)
      if (producerContact != null) {
        splinterProducer.addToContacts(producerContact)
      }
      splinterProducer.InitialRecurDate = _producer.InitialRecurDate
      splinterProducer.RecurDayOfMonth = _producer.RecurDayOfMonth
      splinterProducer.RecurPeriodicity = _producer.RecurPeriodicity
      splinterProducer.AgencyBillPlan = _producer.AgencyBillPlan

      for(code in _producer.ProducerCodes){
        var producerCode = new ProducerCode(bundle, splinterProducer.Currency)
        producerCode.Code = code.Code
        producerCode.Active = code.Active
        producerCode.CommissionPlan = code.CommissionPlan
        splinterProducer.addToProducerCodes( producerCode )
      }
    }
  }

}