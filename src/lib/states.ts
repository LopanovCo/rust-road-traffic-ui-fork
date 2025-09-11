export enum States {
    AddingZoneCanvas = 1,
    AddingZoneMap,
    Waiting,
    EditingZone,
    DeletingZoneCanvas,
    DeletingZoneMap,
    PickPolygon,
    AddingEntryCanvas,
    AddingExitCanvas,
}

export enum SubscriberState {
    Init = 'init',
    ReInit = 're-init'
}