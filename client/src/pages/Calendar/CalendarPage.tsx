import SchedulerContainer from './components/Scheduler/SchedulerContainer';

function CalendarPage(): JSX.Element {
  return (
    <div className="h-[calc(100% - 48px)] flex flex-col">
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-3">
        <div className="col-span-10 rounded-lg">
          <SchedulerContainer />
        </div>
      </div>
    </div>
  );
}

export default CalendarPage;
