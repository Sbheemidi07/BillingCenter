package edge.capabilities.commission.plugin

uses edge.Plugin.pcintegration.authorization.EdgeAuthorizationAPI
uses edge.capabilities.commission.dto.CommissionDTO
uses edge.capabilities.commission.dto.PolicyCommissionDTO
uses edge.capabilities.commission.dto.PolicyCommissionSummaryDTO
uses edge.capabilities.commission.dto.PolicyPeriodDTO
uses edge.capabilities.commission.dto.PolicyProducerDTO
uses edge.capabilities.currency.dto.AmountDTO
uses edge.capabilities.commission.dto.StatementDTO
uses edge.capabilities.commission.dto.StatementPolicyDTO
uses edge.capabilities.helpers.AccountUtil
uses edge.di.annotations.ForAllGwNodes
uses edge.security.EffectiveUserProvider
uses edge.security.authorization.EdgeAuthorizationDTO
uses edge.security.authorization.exception.AuthorizationException
uses edge.exception.EntityNotFoundException
uses gw.api.locale.DisplayKey
uses gw.search.PolicySearchCriteria
uses java.util.ArrayList
uses gw.pl.currency.MonetaryAmount
uses gw.api.database.Query
uses java.lang.Integer
uses edge.capabilities.billing.plugin.IGatewayProducerCodeRetrievalPlugin

class DefaultCommissionPlugin implements ICommissionPlugin  {

  private var _userProvider: EffectiveUserProvider as readonly UserProvider
  private var _gatewayProducerCodeRetrievalPlugin: IGatewayProducerCodeRetrievalPlugin as readonly GatewayProducerCodeRetrievalPlugin

  @ForAllGwNodes
  construct(userProvider: EffectiveUserProvider, gatewayProducerCodeRetrievalPlugin: IGatewayProducerCodeRetrievalPlugin) {
    this._userProvider = userProvider
    this._gatewayProducerCodeRetrievalPlugin = gatewayProducerCodeRetrievalPlugin
  }

  override function getPoliciesInForceByAccount(accountID: String) : PolicyCommissionDTO[] {
    return getPoliciesByAccount(accountID)*.PolicyCommissions.map(\policyCommission -> toPolicyCommissionDTO(policyCommission))
  }

  override function getCommissionsTransactionsByAccount(accountID: String) : CommissionDTO[] {
    var result = new ArrayList<CommissionDTO>()
    var query = getPoliciesByAccount(accountID)*.findCommissionsReserveTxns()*.Query
    if (query != null) {
      query.each(\queryResult -> {
        queryResult.each(\commission -> result.add(toCommissionDTO(commission)))
      })
    }
    return result.toTypedArray()
  }

  override function getAuthorizationsForPolicies(policies: PolicyPeriod[]): List<EdgeAuthorizationDTO> {
    return getEdgeAutzAPI().getAuthorizationsForPolicies(UserProvider.EffectiveUser.Username, policies.map(\aPolicyPeriod -> aPolicyPeriod.PolicyNumber))
  }

  override function getPolicyPeriods(policyNumber: String): PolicyPeriodDTO[] {
    final var policySearch = PolicySearchCriteria.searchPoliciesByNumber(policyNumber)

    if (policySearch == null) {
      throw new EntityNotFoundException(){
        : Message = "Policy not found ${policyNumber}"}
    }

    if(!getEdgeAutzAPI().isAuthorizedForPolicy(UserProvider.EffectiveUser.Username, policyNumber)) {
      throw new AuthorizationException(){
        : Message = "Can't access Policy ${policyNumber}"}
    }

    return policySearch.Policy.PolicyPeriods.map(\policyPeriod -> toPolicyPeriodDTO(policyPeriod));
  }

  override function getPolicyCommissionSummary(policyNumber: String, termNumber: int, producerCodes: String[]): PolicyCommissionSummaryDTO {
    var policyPeriod = getPolicyPeriod(policyNumber, termNumber)
    return toPolicyCommissionSummaryDTO(policyPeriod, producerCodes)
  }

  override function getCommissionsTransactionsByPolicyPeriod(policyNumber: String, termNumber: int): CommissionDTO[] {
    var result = new ArrayList<CommissionDTO>()
    var policyPeriod = getPolicyPeriod(policyNumber, termNumber)
    var query = policyPeriod.findCommissionsReserveTxns().Query
    if (query != null) {
      query.each(\commission -> result.add(toCommissionDTO(commission)))
    }
    return result.toTypedArray()
  }

  override function getStatements(producerCode: String): StatementDTO[] {
    if(!hasProducerCodeAccess(producerCode)) {
      throw new AuthorizationException(){
          : Message = "Can't access ProducerCode ${producerCode}"}
    }

    var producer = Query.make(ProducerCode).compare("Code", Equals, producerCode).select().AtMostOneRow.Producer
    return producer.findStatements().map(\statement -> toStatementDTO(statement)).toTypedArray();
  }

  override function getStatementPolicies(statement: String): StatementPolicyDTO[] {
    var producerStatement = Query.make(ProducerStatement).compare("StatementNumber", Equals, statement).select().AtMostOneRow
    var statementPolicies = producerStatement.getItemEvents(null, false).map(\transaction -> toStatementPolicyDTO(transaction, producerStatement)).toTypedArray()
    var policyNumbers = statementPolicies*.PolicyNumber.toSet().toTypedArray()

    verifyAccessToPolicies(policyNumbers)

    return statementPolicies;
  }

  private function verifyAccessToPolicies(policyNumbers : String[]){
    if(policyNumbers.Count > 0) {
      var policyAccess = getEdgeAutzAPI().getAuthorizationsForPolicies(UserProvider.EffectiveUser.Username, policyNumbers).where(\authDTO -> authDTO.IsAuthorized)*.EntityID
      if(!policyAccess.HasElements) {
        throw new AuthorizationException(){
            : Message = "User is not allowed to access any policy on the statement"}
      }
    }
  }

  private function hasProducerCodeAccess(targetProducerCode: String) : boolean{
    var accessibleProducerCodes = GatewayProducerCodeRetrievalPlugin.getProducerCodes()
    if(accessibleProducerCodes.where( \ accessibleProducerCode -> accessibleProducerCode == targetProducerCode ).Empty) {
      return false
    }
    return true
  }

  private function toStatementPolicyDTO(transaction: Map<String, Object>, statement: ProducerStatement): StatementPolicyDTO {
    var result = new StatementPolicyDTO()
    var commission = getCommissionAmount(transaction, statement)
    var policyNumberAndTermNumber = String.valueOf(transaction.get("PolicyNumber"))
    var policyPeriod = getPolicy(policyNumberAndTermNumber)

    result.PolicyNumber = policyPeriod.PolicyNumber
    result.TermNumber = policyPeriod.TermNumber
    result.Account = policyPeriod.Account.AccountName
    result.AccountNumber = policyPeriod.Account.AccountNumber
    result.EarnedItems = String.valueOf(transaction.get("NumberEarned"))
    result.Commission = AmountDTO.fromMonetaryAmount(commission)

    return result
  }

  private function getPolicy(policyNumberAndTermNumber: String): PolicyPeriod {
    var splitParts = policyNumberAndTermNumber.split("-")
    var termNumber = splitParts.last()
    var policyNumber = policyNumberAndTermNumber.substring(0, policyNumberAndTermNumber.lastIndexOf('-'))
    return PolicyPeriod.finder.findByPolicyNumberAndTerm(policyNumber, Integer.parseInt(termNumber))
  }

  /**
   * Code logic from ProducerStatement.pcf
   */
  private function getCommissionAmount(transaction : Map<String, Object>, producerStatement: ProducerStatement) : MonetaryAmount {
    var commissionAmount = transaction.get("CommissionAmount")
    return ((commissionAmount == null ? 0 : commissionAmount) as java.math.BigDecimal).ofCurrency(producerStatement.Currency)
  }

  private function toStatementDTO(statement: ProducerStatement) : StatementDTO {
    var result = new StatementDTO()
    result.Date = statement.StatementDate
    result.Statement = statement.DisplayName
    result.Payment = AmountDTO.fromMonetaryAmount(statement.Summary.firstWhere( \ item -> item.Item.equalsIgnoreCase('Policy Activity')).Amount)
    result.NetAmount = AmountDTO.fromMonetaryAmount(statement.NetAmountSentAndReceived)
    result.Balance = AmountDTO.fromMonetaryAmount(statement.Balance)
    result.Type = statement.Type.DisplayName
    return result;
  }

  function getPolicyPeriod(policyNumber: String, termNumber: int) : PolicyPeriod {
    if(!getEdgeAutzAPI().isAuthorizedForPolicy(UserProvider.EffectiveUser.Username, policyNumber)) {
      throw new AuthorizationException(){
          : Message = "Can't access Policy ${policyNumber}"}
    }

    var policyPeriod = PolicyPeriod.finder.findByPolicyNumberAndTerm(policyNumber, termNumber)
    if (policyPeriod == null) {
      throw new EntityNotFoundException(){
        : Message = "Policy Period not found ${policyNumber} ${termNumber}"}
    }
    return policyPeriod
  }

  private function  getEdgeAutzAPI() : EdgeAuthorizationAPI {
    var effectiveUser = UserProvider.EffectiveUser
    return new EdgeAuthorizationAPI(effectiveUser.Token, effectiveUser.UserContext)
  }

  private function toPolicyCommissionDTO(policyCommission: PolicyCommission) : PolicyCommissionDTO {
    var result = new PolicyCommissionDTO()
    result.Policy = policyCommission.PolicyPeriod.DisplayName;
    result.ProductCode = policyCommission.PolicyPeriod.Policy.getLOBCode().DisplayName
    result.ProducerCode = policyCommission.ProducerCode.Code
    result.ProducerName = policyCommission.ProducerCode.Producer.Name
    result.ProducerRole = policyCommission.Role.DisplayName
    result.Paid = AmountDTO.fromMonetaryAmount(policyCommission.CommissionPaid)
    result.NotPaid = AmountDTO.fromMonetaryAmount(policyCommission.CommissionExpenseBalance.subtract(policyCommission.CommissionPaid))
    result.TotalCommission = AmountDTO.fromMonetaryAmount(policyCommission.CommissionExpenseBalance)
    result.PolicyNumber = policyCommission.PolicyPeriod.PolicyNumber
    result.TermNumber = policyCommission.PolicyPeriod.TermNumber
    return result
  }

  private function toCommissionDTO(commission: CommissionsReserveTxn) : CommissionDTO {
    var result = new CommissionDTO()
    result.Date = commission.TransactionDate
    result.Type = commission.ShortDisplayName
    result.Charge = commission.ChargeCommission.Charge.DisplayName
    result.Basis = AmountDTO.fromMonetaryAmount(commission.Basis)
    result.Rate = commission.Rate
    result.Amount = AmountDTO.fromMonetaryAmount(commission.CommissionAmount)
    result.Policy = commission.PolicyPeriod.DisplayName
    return result
  }

  private function toPolicyPeriodDTO(policyPeriod: PolicyPeriod): PolicyPeriodDTO {
    var result = new PolicyPeriodDTO()
    result.PublicID = policyPeriod.PublicID
    result.PolicyNumber = policyPeriod.PolicyNumber
    result.TermNumber = policyPeriod.TermNumber
    result.EffectiveDate = policyPeriod.PolicyPerEffDate
    result.ExpirationDate = policyPeriod.EndDate
    result.Description = DisplayKey.get("Web.PolicyDetail.PolicyPeriod.DateRange",
        policyPeriod.TermNumber, policyPeriod.PolicyPerEffDate.AsUIStyle, policyPeriod.EndDate.AsUIStyle)
    result.IsInForce = policyPeriod.IsInForce
    return result
  }

  /**
   * Code logic from PolicyDetailCommissionsProducerInfoInputSet.pcf
   */
  private function getPolicyCommission(policyPeriod: PolicyPeriod, role: PolicyRole): PolicyCommission {
    var history = policyPeriod.getPolicyCommissionHistoryForRole(role)
    return history.length == 0 ? null : history[0].PolicyCommission
  }

  private function toPolicyCommissionSummaryDTO(policyPeriod: PolicyPeriod, producerCodes: String[]): PolicyCommissionSummaryDTO {
    var result = new PolicyCommissionSummaryDTO()
    var policyCommission = getPolicyCommission(policyPeriod, PolicyRole.TC_PRIMARY);
    var secondaryPolicyCommission = getPolicyCommission(policyPeriod, PolicyRole.TC_SECONDARY)
    var referrerPolicyCommission = getPolicyCommission(policyPeriod, PolicyRole.TC_REFERRER)

    result.Paid = AmountDTO.fromMonetaryAmount(policyCommission.CommissionPaid)
    result.NotPaid = AmountDTO.fromMonetaryAmount(policyCommission.CommissionExpenseBalance.subtract(policyCommission.CommissionPaid))
    result.TotalCommission = AmountDTO.fromMonetaryAmount(policyCommission.CommissionExpenseBalance)
    result.TotalPremium = AmountDTO.fromMonetaryAmount(policyPeriod.TotalValue)
    result.PrimaryProducer = toProducerDTO(policyCommission, producerCodes)
    result.SecondaryProducer = toProducerDTO(secondaryPolicyCommission, producerCodes)
    result.ReferrerProducer = toProducerDTO(referrerPolicyCommission, producerCodes)

    return result
  }

  private function toProducerDTO(policyCommission: PolicyCommission, producerCodes: String[]): PolicyProducerDTO {
    var result = new PolicyProducerDTO()
    if (policyCommission != null && producerCodes.contains(policyCommission.ProducerCode.Code)) {
      result.ProducerCode = policyCommission.ProducerCode.Code
      result.ProducerName = policyCommission.ProducerCode.Producer.Name
      result.CommissionPlan = policyCommission.CommissionSubPlan.CommissionPlan.DisplayName
      result.StandardCommissionRate = policyCommission.getCommissionRateAsBigDecimal( null )
    }
    return result
  }

  private function getPoliciesByAccount(accountID: String) : PolicyPeriod[] {
    var result = new PolicyPeriod[]{}
    final var account = AccountUtil.getAccountByAccountNumber(accountID)
    if (account != null) {
      var inforcePeriods = account.Policies*.PolicyPeriods.where(\ aPeriod -> aPeriod.IsInForce)
      if (inforcePeriods.length > 0) {
        var policiesWithAccess = getAuthorizationsForPolicies(inforcePeriods)
        var policies = account.Policies.where(\policy -> policiesWithAccess*.EntityID.contains(policy.getLatestPolicyPeriod().PolicyNumber))
        result = policies*.PolicyPeriods
      }
    }
    return result
  }

}
