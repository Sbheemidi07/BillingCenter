package gw.plugin.commission.impl

uses gw.pl.currency.MonetaryAmount
uses gw.plugin.commission.ICommission

uses java.math.BigDecimal

uses entity.CommissionSubPlan

@Export
class Commission implements ICommission {

  construct() {
  }

  public override function selectSubPlan(policyPeriod : PolicyPeriod, commissionPlan : CommissionPlan) : CommissionSubPlan[] {
    return new CommissionSubPlan[0]
  }

  /**
   * @deprecated (since 9.0.2) Use gw.api.domain.charge.ChargeInitializer.overrideCommissionRate() to calculate and override a different
   * commission rate during new charge creation (or gw.api.domain.charge.ChargeInitializer.overrideCommissionAmount() to use a flat amount commission)
   */
  public override function getCommissionRate( policyCommission : PolicyCommission, charge : Charge ) : BigDecimal {
    var role = policyCommission.Role
    var chargeOverrideOfRate = getChargeOverrideOfCommissionRate( charge, role )
    if (chargeOverrideOfRate != null) {
      return chargeOverrideOfRate
    }
    var policyCommissionOverrideOfRate = getPolicyCommissionOverrideOfCommissionRate( policyCommission, charge, role )
    if (policyCommissionOverrideOfRate != null) {
      return policyCommissionOverrideOfRate
    }
    return getCommissionSubPlanRateForCharge( policyCommission.CommissionSubPlan, charge, role )
  }

  private function getChargeOverrideOfCommissionRate( charge : Charge, role : PolicyRole ) : BigDecimal {
    if (charge == null) {
       return null
    }
    return charge.getChargeLevelCommissionRateOverride( role )
  }

  private function getPolicyCommissionOverrideOfCommissionRate( policyCommission : PolicyCommission, charge : Charge,
      role : PolicyRole ) : BigDecimal {
    if (charge != null && !policyCommission.CommissionSubPlan.isCommissionable( charge.ChargePattern, role, charge.PolicySection.SectionType )) {
      return null
    }
    return policyCommission.CmsnPlanOverridePercentage
  }

  private function getCommissionSubPlanRateForCharge(commissionSubPlan : CommissionSubPlan, charge : Charge, role : PolicyRole) : BigDecimal {
    if (charge != null and not isCommissionable(commissionSubPlan, charge, role)) {
      return null
    }
    if (charge.LayerParty != null
        and charge.LayerParty.getLayer() != null
        and charge.LayerParty.getLayer().isCoinsured()) {
      return commissionSubPlan.getBaseRate(charge.ChargePattern, role, charge.PolicySection.SectionType, charge.LayerParty)
    }
    return commissionSubPlan.getBaseRate(charge.ChargePattern, role, charge.PolicySection.SectionType, charge.CoinsuranceParty)
  }

  /**
   * Returns a Boolean indicating whether or not the given amount of commission should be made payable for the given
   * ItemCommission.
   *
   * <br/><br/><b>WARNING!</b><br/>
   * In most cases, using this method to 'delay' commission earnings will not work as expected,
   * because it will only be called once for an earning trigger.
   * It can be used as a viable workaround in some limited use cases,
   * but for most requirements that aren't OOTB, using 'Custom' payable criteria is the recommended solution.
   *
   * @param itemCommission ItemCommission on which this commission will be made payable
   * @param amountToMakePayable   The amount to make payable
   * @return whether or not to allow this amount to become payable
   */
  override function shouldMakeCommissionPayable(itemCommission : ItemCommission, amountToMakePayable : MonetaryAmount) : Boolean {
    return true
  }

  override function getCommissionRateOverrideDuringProducerTransferForNewPolicyCommission( originalPolicyCommission : PolicyCommission ) : BigDecimal {
    return originalPolicyCommission.CmsnPlanOverridePercentage
  }

  override function getCustomItemCommissionAllocations(itemCommissions : Set<ItemCommission>) : Map<InvoiceItem,MonetaryAmount> {
   //note: by default the "custom" setting merely allocates all unpaid commission
   var allocations = new HashMap<InvoiceItem, MonetaryAmount>()
    foreach(itemCommission in  itemCommissions) {
      var invoiceItem = itemCommission.getInvoiceItem()
      var unpaid = itemCommission.CommissionReserve
      if (!unpaid.IsZero) {
        allocations.put(invoiceItem, unpaid)
      }
    }
    return allocations
  }

  override function shouldWriteoffCommissionWhenProducerCodeRemoved(itemCommission: ItemCommission): boolean {
    /**
     * DO NOT REMOVE OR ALTER THIS SECTION UNLESS YOU KNOW WHAT YOU ARE DOING.
     *
     * If an ItemCommission's PolicyRole has a Charge level overridden commission amount (instead of rate),
     * this plugin *MUST* return true for that ItemCommission.
     */
    if (itemCommission.InvoiceItem.Charge.getChargeLevelCommissionAmountOverride(itemCommission.PolicyCommission.Role) != null) {
      return true
    }

    //Custom configuration goes here
    return true
  }

  override function distributeCommissionWriteoffAcrossItemCommissions(itemCommissions : List<ItemCommission>, writeoffAmount : MonetaryAmount) : Map<ItemCommission,MonetaryAmount> {
    var sortedItems = itemCommissions.sortBy(\ itemCommission -> itemCommission.InvoiceItem.EventDate)
    var allocations = new HashMap<ItemCommission, MonetaryAmount>()
    var writeoffRemaining = writeoffAmount

    // Distribute across commission reserve
    for(var itemCommission in sortedItems) {
      var itemCommissionReserve = itemCommission.CommissionReserve
      // Only allocate to reserve when it reduces the remaining write-off amount
      if (itemCommissionReserve.isSameSignAs(writeoffAmount)) {
        var itemWriteoffAmount = 0bd.ofCurrency(writeoffAmount.Currency)
        if (writeoffAmount.IsPositive) {
          itemWriteoffAmount = itemCommissionReserve.min(writeoffRemaining)
        } else if (itemCommissionReserve.IsNegative) {
          itemWriteoffAmount = itemCommissionReserve.max(writeoffRemaining)
        }

        if (!itemWriteoffAmount.IsZero) {
          allocations.put(itemCommission, itemWriteoffAmount)
          writeoffRemaining = writeoffRemaining.subtract(itemWriteoffAmount)
        }
      }
    }

    // Distribute any remaining across earned commissions not paid on payment receipt
    for (var itemCommission in sortedItems) {
      var earnedCommissionThatIsEligibleToUnearn = itemCommission.CommissionEligibleToWriteOff
      var itemCommissionReserve = itemCommission.CommissionReserve
      // Avoid allocating to items if the reserve has opposite sign
      // and only allocate to earnings when it reduces the remaining write-off amount
      if ((itemCommissionReserve.isSameSignAs(writeoffAmount) || itemCommissionReserve.IsZero)
          && earnedCommissionThatIsEligibleToUnearn.isSameSignAs(writeoffAmount)) {
        var itemWriteoffAmount = 0bd.ofCurrency(writeoffAmount.Currency)
        if (writeoffAmount.IsPositive) {
          itemWriteoffAmount = earnedCommissionThatIsEligibleToUnearn.min(writeoffRemaining)
        } else if (earnedCommissionThatIsEligibleToUnearn.IsNegative) {
          itemWriteoffAmount = earnedCommissionThatIsEligibleToUnearn.max(writeoffRemaining)
        }

        if (!itemWriteoffAmount.IsZero) {
          var totalAllocation = itemWriteoffAmount
          var existingAllocation = allocations.get(itemCommission)
          if (existingAllocation != null) {
            totalAllocation += existingAllocation
          }
          allocations.put(itemCommission, totalAllocation)
          writeoffRemaining = writeoffRemaining.subtract(itemWriteoffAmount)
        }
      }
    }
    return allocations
  }

  override function shouldWriteOffActiveCommissionForChargeWrittenOff(chargeWrittenOff : ChargeWrittenOff) : boolean {
    return false
  }

  /**
   * Determines whether or not the given charge should be given commission.  Typically the answer to
   * this question would be whether or not the charge is commissionable according to the default charge commission's
   * policy commission's commission sub plan, unless a commission sub plan is explicitly provided, or if the charge
   * is not a policy period charge.
   * See {@link CommissionSubPlan#isCommissionable( entity.ChargePattern, typekey.PolicyRole)}
   * @param commissionSubPlan optional parameter of an explicit subplan to use, rather than getting it off of the
   * default charge commission
   * @param charge The charge that we wish to check if it should be given commission
   * @param role The role in which to check if the given charge is commissionable
   * @return True if the provided charge should be given commission
   */
  override function isCommissionable(commissionSubPlan : CommissionSubPlan, charge : Charge, role : PolicyRole) : boolean {
      if (commissionSubPlan != null) {
        return commissionSubPlan.isCommissionable( charge.ChargePattern, role, charge.PolicySection.SectionType )
      } else if (!charge.PolicyPeriodCharge || charge.getDefaultChargeCommission(role) == null) {
        return false
      } else {
        return charge.getDefaultChargeCommission(role).PolicyCommission.CommissionSubPlan.isCommissionable( charge.ChargePattern, role, charge.PolicySection.SectionType )
      }
  }
}
