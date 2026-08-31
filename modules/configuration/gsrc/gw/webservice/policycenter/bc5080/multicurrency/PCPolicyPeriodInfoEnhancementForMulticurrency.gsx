package gw.webservice.policycenter.bc5080.multicurrency

uses gw.api.database.Query
uses gw.api.locale.DisplayKey
uses gw.api.webservice.exception.BadIdentifierException
uses gw.api.webservice.exception.EntityStateException
uses gw.webservice.policycenter.bc5080.entity.types.complex.PCPolicyPeriodInfo
uses typekey.Currency

/**
 * Defines behavior for a {@link PCPolicyPeriodInfo}. These are utility methods
 * (mostly lookup) used in implementing behavior in its subtype enhancements
 * such as {@link
 * PCPolicyPeriodInfoEnhancementForMulticurrency#findPolicyPeriodForUpdate
 * find an existing} {@link PolicyPeriod PolicyPeriod}.
 */
@Export
enhancement PCPolicyPeriodInfoEnhancementForMulticurrency : PCPolicyPeriodInfo {

  function populateNewSplinterPolicyPCPolicyPeriodInfo(mainPolicyPeriodInGroup: PolicyPeriod, newCurrency: Currency) {
    this.PolicyNumber = mainPolicyPeriodInGroup.PolicyNumber.concat("-").concat(newCurrency.Code)
    this.TermNumber = mainPolicyPeriodInGroup.TermNumber
    this.PCPolicyPublicID = mainPolicyPeriodInGroup.Policy.PCPublicID
    this.TermConfirmed = mainPolicyPeriodInGroup.TermConfirmed
  }

  function throwBadIdentifierExceptionIfPolicyPeriodIsNull(policyPeriod: PolicyPeriod) {
    if (policyPeriod == null) {
      var message = (this.PCPolicyPublicID != null)
          ? DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriodByPCPolicyPublicID", this.PCPolicyPublicID, this.PolicyNumber, this.TermNumber)
          : DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriod", this.PolicyNumber, this.TermNumber)

      throw new BadIdentifierException(message)
    }
  }

  function throwBadIdentifierExceptionIfPolicyPeriodAlreadyExistsCurrencyAware(currency: Currency) {
    var existingPeriod = this.findByPolicyPublicIDOrPolicyNumberCurrencyAware(this.PCPolicyPublicID, this.TermNumber, this.PolicyNumber, currency)
    if (existingPeriod != null and existingPeriod.Policy.PCPublicID != null) {
      throw new BadIdentifierException(
          DisplayKey.get("Webservice.Error.PolicyPeriodExists", this.PCPolicyPublicID))
    }

    if (existingPeriod != null) {
      throw new BadIdentifierException(
          DisplayKey.get("Webservice.Error.PolicyPeriodExistsPolicyAndTermNumber", this.PolicyNumber, this.TermNumber))
    }
  }

  function findPolicyPeriodForUpdateCurrencyAware(currency: Currency) : PolicyPeriod {
    var bundle = gw.transaction.Transaction.Current
    var period = findPolicyPeriodCurrencyAware(currency)
    period = bundle.add(period)
    this.updatePCPublicID(period)
    return period
  }

  function findPolicyPeriodCurrencyAware(currency: Currency) : PolicyPeriod {
    var period = findByPolicyPublicIDOrPolicyNumberCurrencyAware(this.PCPolicyPublicID, this.TermNumber,
        this.PolicyNumber, currency)

    if (period == null) {
      var message = (this.PCPolicyPublicID != null)
          ? DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriodByPCPolicyPublicIDCurrencyAware", this.PCPolicyPublicID, this.PolicyNumber, this.TermNumber, currency)
          : DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriodCurrencyAware", this.PolicyNumber, this.TermNumber, currency)

      throw new BadIdentifierException(message)
    }

    if (period.Archived) {
      throw new EntityStateException(
          DisplayKey.get('Webservice.Error.OperationNotPermittedOnArchivedPolicyPeriod'))
    }
    return period
  }

  function findByPolicyPublicIDOrPolicyNumberCurrencyAware(pcPolicyPublicID : String, termNumber : int,
                                                           policyNumber : String, currency: Currency) : PolicyPeriod {
    var period : PolicyPeriod
    if (pcPolicyPublicID != null and not this.InstructionForPolicyPeriodProgram) {
      period = findByPolicyPublicIDAndTermCurrencyAware(pcPolicyPublicID, termNumber, currency)
      if (period != null) {
        return period
      }
    }
    return findByPolicyNumberAndTermCurrencyAware(policyNumber, termNumber, currency)
  }

  function findByPolicyPublicIDAndTermCurrencyAware(publicIDinPC: String, termNumber: int, currency: Currency): PolicyPeriod {
    var policyPeriodQuery = Query.make(PolicyPeriod)
    policyPeriodQuery.compare(PolicyPeriod#TermNumber, Equals, termNumber)
    policyPeriodQuery.compare(PolicyPeriod#Currency, Equals, currency)
    var policyTable = policyPeriodQuery.join(PolicyPeriod#Policy)
    policyTable.compare(Policy#PCPublicID, Equals, publicIDinPC)

    var queryResult = policyPeriodQuery.select().FirstResult
    if (queryResult != null) {
      return queryResult
    }
    var currentBundle = gw.transaction.Transaction.Current
    if (currentBundle != null) {
      var inBundleResult = currentBundle.InsertedBeans
          .whereTypeIs(PolicyPeriod)
          .firstWhere(\elt -> elt.Policy.PCPublicID == publicIDinPC and elt.TermNumber == termNumber and elt.Currency == currency)
      return inBundleResult
    }
    return null
  }

  function findByPolicyNumberAndTermCurrencyAware(policyNumber : String, termNumber : int, currency: Currency) : PolicyPeriod {
    var policyPeriodQuery = Query.make(PolicyPeriod)
    policyPeriodQuery.compare(PolicyPeriod#PolicyNumber, Equals, policyNumber)
    policyPeriodQuery.compare(PolicyPeriod#TermNumber, Equals, termNumber)
    policyPeriodQuery.compare(PolicyPeriod#Currency, Equals, currency)

    var queryResult = policyPeriodQuery.select().FirstResult
    if (queryResult != null) {
      return queryResult
    }
    var currentBundle = gw.transaction.Transaction.Current
    if (currentBundle != null) {
      var inBundleResult = currentBundle.InsertedBeans
          .whereTypeIs(PolicyPeriod)
          .firstWhere(\elt -> elt.PolicyNumber == policyNumber and elt.TermNumber == termNumber and elt.Currency == currency)
      return inBundleResult
    }
    return null
  }

  function findMainPeriodInCurrencyGroupOrSinglePeriodByPublicIDOrPolicyNumber(pcPolicyPublicID : String,
                                                                               termNumber : int,
                                                                               policyNumber : String,
                                                                               allowNullResult: boolean = false): PolicyPeriod {
    var policyPeriod : PolicyPeriod
    if (pcPolicyPublicID != null and not this.InstructionForPolicyPeriodProgram) {
      policyPeriod = findMainPolicyPeriodInCurrencyGroupByPublicIDAndTerm(pcPolicyPublicID, termNumber)
      if (policyPeriod != null) {
        return policyPeriod
      }
    }

    policyPeriod = findMainPolicyPeriodInCurrencyGroupByPolicyNumberAndTerm(policyNumber, termNumber)

    if (policyPeriod == null) {
      policyPeriod = findPolicyPeriod(pcPolicyPublicID, termNumber, policyNumber, allowNullResult)
    }
    return policyPeriod
  }

  private function findMainPolicyPeriodInCurrencyGroupByPublicIDAndTerm(publicIDinPC : String, termNumber : int): PolicyPeriod {
    var policyPeriodQuery = Query.make(PolicyPeriod)
    policyPeriodQuery.compare(PolicyPeriod#TermNumber, Equals, termNumber)
    var policyTable = policyPeriodQuery.join(PolicyPeriod#Policy)
    policyTable.compare(Policy#PCPublicID, Equals, publicIDinPC)
    policyPeriodQuery.join(MixedCurrencyPolicyPeriodGroup, MixedCurrencyPolicyPeriodGroup#MainPolicyPeriod.PropertyInfo.Name)

    var queryResult = policyPeriodQuery.select().AtMostOneRow
    if (queryResult != null) {
      return queryResult
    }
    var currentBundle = gw.transaction.Transaction.Current
    if (currentBundle != null) {
      var inBundleResult = currentBundle.InsertedBeans
          .whereTypeIs(PolicyPeriod)
          .firstWhere(\elt -> elt.Policy.PCPublicID == publicIDinPC and elt.TermNumber == termNumber and elt.MainPolicyPeriodInCurrencyGroup)
      return inBundleResult
    }
    return null
  }

  private function findMainPolicyPeriodInCurrencyGroupByPolicyNumberAndTerm(policyNumber : String, termNumber : int): PolicyPeriod {
    var policyPeriodQuery = Query.make(PolicyPeriod)
    policyPeriodQuery.compare(PolicyPeriod#PolicyNumber, Equals, policyNumber)
    policyPeriodQuery.compare(PolicyPeriod#TermNumber, Equals, termNumber)
    policyPeriodQuery
        .join(MixedCurrencyPolicyPeriodGroup, MixedCurrencyPolicyPeriodGroup#MainPolicyPeriod.PropertyInfo.Name)

    var queryResult = policyPeriodQuery.select().AtMostOneRow
    if (queryResult != null) {
      return queryResult
    }
    var currentBundle = gw.transaction.Transaction.Current
    if (currentBundle != null) {
      var inBundleResult = currentBundle.InsertedBeans
          .whereTypeIs(PolicyPeriod)
          .firstWhere(\elt -> elt.PolicyNumber == policyNumber and elt.TermNumber == termNumber and elt.MainPolicyPeriodInCurrencyGroup)
      return inBundleResult
    }
    return null
  }

  private function findPolicyPeriod(pcPolicyPublicID: String, termNumber: Integer, policyNumber: String, allowNullResult: boolean) : PolicyPeriod {
    var period = this.findByPolicyPublicIDOrPolicyNumber(pcPolicyPublicID ?: this.PCPolicyPublicID, termNumber ?: this.TermNumber, policyNumber ?: this.PolicyNumber)

    if (period == null and not allowNullResult) {
      var message = (this.PCPolicyPublicID != null)
          ? DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriodByPCPolicyPublicID", this.PCPolicyPublicID, this.PolicyNumber, this.TermNumber)
          : DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriod", this.PolicyNumber, this.TermNumber)

      throw new BadIdentifierException(message)
    }
    if (period != null and period.Archived) {
      throw new EntityStateException(
          DisplayKey.get('Webservice.Error.OperationNotPermittedOnArchivedPolicyPeriod'))
    }
    return period
  }
}