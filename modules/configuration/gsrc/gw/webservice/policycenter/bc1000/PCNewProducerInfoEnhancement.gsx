package gw.webservice.policycenter.bc1000

uses gw.api.locale.DisplayKey
uses gw.api.webservice.exception.BadIdentifierException
uses gw.pl.persistence.core.Bundle
uses gw.webservice.policycenter.bc1000.entity.types.complex.PCNewProducerInfo
uses typekey.Currency

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement PCNewProducerInfoEnhancement : PCNewProducerInfo {
  function toNewProducer(bundle : Bundle) : Producer {
    final var mainProducerCurrency = Currency.get(this.PreferredCurrency)
    if (mainProducerCurrency == null) {
      throw new BadIdentifierException(
          DisplayKey.get("Webservice.Error.Currency.Unknown", this.PreferredCurrency)
      )
    }
    final var agencyBillPlansByCurrency = this.AgencyBillPlans

    final var mainProducer = new Producer(bundle, mainProducerCurrency)
    mainProducer.PublicID = this.PublicID
    mainProducer.Name = this.ProducerName
    mainProducer.NameKanji = this.ProducerNameKanji
    mainProducer.Tier = this.Tier == null ? TC_BRONZE : ProducerTier.get(this.Tier)

    setProducerAttributes(mainProducer,
        agencyBillPlansByCurrency.get(mainProducerCurrency))

    //Create sibling producers as necessary for each supported Currency
    for (var currency in this.mapCurrencyPlanPair().keySet()) {   //we only care about unique currencies
      if (currency != mainProducerCurrency) {
        createProducerForCurrency(mainProducer, currency,
            agencyBillPlansByCurrency.get(currency))
      }
    }
    return mainProducer
  }

  private function
  createProducerForCurrency(mainProducer : Producer, currency : Currency,
      agencyBillPlan : AgencyBillPlan) {
    final var newProducer =
        this.createProducerForCurrency(mainProducer, currency)
    newProducer.AgencyBillPlan = agencyBillPlan
  }

  private function setProducerAttributes(
      mainProducer : Producer, agencyBillPlan : AgencyBillPlan) {
    final var producerContact = this.PrimaryContact == null
        ? null
        : this.PrimaryContact.$TypeInstance.toProducerContact(mainProducer)
    this.setProducerAttributes(mainProducer, producerContact)
    mainProducer.AgencyBillPlan = agencyBillPlan
  }
}
