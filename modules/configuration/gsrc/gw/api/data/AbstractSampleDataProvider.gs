package gw.api.data

uses gw.api.databuilder.*

@Export
abstract class AbstractSampleDataProvider {

  /**
   * Return true if this data collection has already been loaded into the DB.
   * Subclasses should check this using finders.  Subclasses must override.
   */
  public abstract property get AlreadyLoaded() : boolean

  /**
   * Called on every provider to load the data
   */
  public abstract function load()

  public abstract property get CollectionName(): String
}
