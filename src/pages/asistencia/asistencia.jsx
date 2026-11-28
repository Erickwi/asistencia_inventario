import { useState, useEffect, useCallback } from "react";
import api from "@/utils/axios";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import moment from "moment";
import { useUser } from "@/utils/UserContext";
import { crearLog } from "@/utils/logs";
import AsistenciaStats from "./components/AsistenciaStats";
import AsistenciaFilters from "./components/AsistenciaFilters";
import AsistenciaRegularTable from "./components/AsistenciaRegularTable";
import AsistenciaEventosTable from "./components/AsistenciaEventosTable";

export default function Asistencia() {
  const { user } = useUser();
  const [currentPage, setCurrentPage] = useState(1);
  const [filteredData, setFilteredData] = useState([]);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString()
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const [activeTab, setActiveTab] = useState("regular");
  const [availableEvents, setAvailableEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [eventAttendanceData, setEventAttendanceData] = useState([]);
  const [Departments, setDepartments] = useState([]);

  const [eventCurrentPage, setEventCurrentPage] = useState(1);

  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDepartment, dateFilter]);

  useEffect(() => {
    setEventCurrentPage(1);
  }, [selectedEvent]);

  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isDesktop = windowSize.width >= 768;
  const availableHeight = isDesktop
    ? windowSize.height - 170
    : undefined;

  const recordsPerPage = (() => {
    if (!isDesktop) return 3;
    if (availableHeight < 350) return 3;
    if (availableHeight < 400) return 4;
    if (availableHeight < 450) return 5;
    if (availableHeight < 550) return 6;
    if (availableHeight < 600) return 8;
    return 5;
  })();

  const eventRecordsPerPage = recordsPerPage;
  const [serverTotalPages, setServerTotalPages] = useState(1);
  const totalPages = serverTotalPages;

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "--";
    return moment(dateString).format("YYYY-MM-DD");
  };

  const formatTimeForDisplay = (timeString) => {
    if (!timeString) return "--";
    return timeString;
  };

  const fetchAttendanceData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/asistencias/usuarios-resumen");
      const data = response.data;
      setTotalEmployees(data.length);
      setPresentToday(data.filter((item) => item.estado === 1).length);
      setAbsentToday(data.filter((item) => item.estado === 0).length);
      setIsLoading(false);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  }, []);

  const fetchRegularAttendanceTableData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: (currentPage - 1).toString(),
        size: recordsPerPage.toString(),
      });
      if (searchQuery.trim()) {
        params.append("buscar", searchQuery.trim());
      }
      if (selectedDepartment && selectedDepartment !== "all") {
        params.append("departamento", selectedDepartment);
      }
      if (dateFilter && dateFilter !== "all") {
        params.append("dateFilter", dateFilter);
      }

      let response;
      try {
        response = await api.get(`/asistencias/paginadas?${params.toString()}`);
      } catch (err) {
        response = await api.get("/asistencias/filtradas?evento=regular");
      }

      const data = response.data;
      if (data && data.content) {
        setFilteredData(data.content);
        setServerTotalPages(data.page?.totalPages ?? data.totalPages ?? 1);
      } else if (Array.isArray(data)) {
        let filtered = data;
        if (searchQuery.trim() !== "") {
          filtered = filtered.filter((item) =>
            item.nombre.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        if (selectedDepartment && selectedDepartment !== "all") {
          filtered = filtered.filter(
            (item) => item.departamento === selectedDepartment
          );
        }
        if (dateFilter && dateFilter !== "all") {
          const now = moment();
          filtered = filtered.filter((item) => {
            const itemDate = moment(item.fecha);
            if (dateFilter === "today") return itemDate.isSame(now, "day");
            if (dateFilter === "thisWeek") return itemDate.isBetween(now.clone().startOf("week"), now.clone().endOf("week"), null, "[]");
            if (dateFilter === "lastMonth") {
              const lastMonth = now.clone().subtract(1, "month");
              return itemDate.isBetween(lastMonth.startOf("month"), lastMonth.endOf("month"), null, "[]");
            }
            return true;
          });
        }
        setFilteredData(filtered);
        setServerTotalPages(Math.ceil(filtered.length / recordsPerPage) || 1);
      }
      setIsLoading(false);
    } catch (err) {
      setError(err.message);
      await crearLog(
        `ERROR: No se pudieron cargar los datos de asistencia regular: ${err.message}`,
        user.userId
      );
      setIsLoading(false);
    }
  }, [user.userId, currentPage, recordsPerPage, searchQuery, selectedDepartment, dateFilter]);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await api.get("/departamentos");
        const formattedDepartments = response.data.map((dept) => ({
          label: dept.nombreDepartamento,
          value: dept.nombreDepartamento,
        }));
        setDepartments([
          { label: "Todos", value: "all" },
          ...formattedDepartments,
        ]);
      } catch (err) {
        console.error("Error fetching departments:", err);
        toast.error("Error al cargar los departamentos.");
        await crearLog(
          `ERROR: No se pudieron cargar los departamentos en asistencia: ${err.message}`,
          user.userId
        );
        setDepartments([{ label: "Todos", value: "all" }]);
      }
    };

    fetchDepartments();
  }, [user.userId]);

  useEffect(() => {
    fetchAttendanceData();
    fetchRegularAttendanceTableData();
  }, [fetchAttendanceData, fetchRegularAttendanceTableData]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get(
          "/asistencias/eventos-disponibles-todos"
        );
        setAvailableEvents(response.data);
      } catch (err) {
        console.error("Error al cargar eventos:", err);
        toast.error("Error al cargar eventos disponibles.");
        await crearLog(
          `ERROR: No se pudieron cargar los eventos disponibles: ${err.message}`,
          user.userId
        );
      }
    };

    fetchEvents();
  }, [user.userId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeTab === "regular") {
      fetchRegularAttendanceTableData();
    }
  }, [activeTab, fetchRegularAttendanceTableData]);

  const loadEventAttendance = useCallback(async (eventName) => {
    if (!eventName) {
      setEventAttendanceData([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await api.get(
        `/asistencias/filtradas?evento=${encodeURIComponent(eventName)}`
      );
      setEventAttendanceData(response.data);
    } catch (err) {
      console.error("Error loading event attendance:", err);
      toast.error("No se pudieron cargar los datos del evento.");
      await crearLog(
        `ERROR: No se pudieron cargar los datos del evento ${eventName}: ${err.message}`,
        user.userId
      );
      setEventAttendanceData([]);
    } finally {
      setIsLoading(false);
    }
  }, [user.userId]);

  const handleTabChange = (value) => {
    setActiveTab(value);
    if (value === "regular") {
      setSelectedEvent("");
      fetchRegularAttendanceTableData();
    } else if (value === "events") {
      if (selectedEvent) {
        loadEventAttendance(selectedEvent);
      } else if (availableEvents.length > 0) {
        const firstEvent = availableEvents[0];
        setSelectedEvent(firstEvent);
        loadEventAttendance(firstEvent);
      } else {
        setEventAttendanceData([]);
      }
    }
  };

  useEffect(() => {
    if (activeTab === "events" && selectedEvent) {
      loadEventAttendance(selectedEvent);
    }
  }, [activeTab, selectedEvent, loadEventAttendance]);

  const currentRecords = isDesktop && Array.isArray(filteredData) && filteredData.length > recordsPerPage
    ? filteredData.slice(
        (currentPage - 1) * recordsPerPage,
        currentPage * recordsPerPage
      )
    : filteredData;

  const filteredEventRecords = eventAttendanceData.filter((item) => {
    const matchesName =
      searchQuery.trim() === "" ||
      (item.nombre &&
        item.nombre.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDept =
      selectedDepartment === "all" || item.departamento === selectedDepartment;

    let matchesDate = true;
    if (dateFilter && dateFilter !== "all" && item.fecha) {
      const now = moment();
      const itemDate = moment(item.fecha);
      if (dateFilter === "today") {
        matchesDate = itemDate.isSame(now, "day");
      } else if (dateFilter === "thisWeek") {
        const startOfWeek = now.clone().startOf("week");
        const endOfWeek = now.clone().endOf("week");
        matchesDate = itemDate.isBetween(startOfWeek, endOfWeek, null, "[]");
      } else if (dateFilter === "lastMonth") {
        const lastMonth = now.clone().subtract(1, "month");
        const startOfLastMonth = lastMonth.startOf("month");
        const endOfLastMonth = lastMonth.endOf("month");
        matchesDate = itemDate.isBetween(
          startOfLastMonth,
          endOfLastMonth,
          null,
          "[]"
        );
      }
    }

    return matchesName && matchesDept && matchesDate;
  });

  const eventCurrentRecords = isDesktop
    ? filteredEventRecords.slice(
        (eventCurrentPage - 1) * eventRecordsPerPage,
        eventCurrentPage * eventRecordsPerPage
      )
    : filteredEventRecords;

  const eventTotalPages = Math.ceil(
    filteredEventRecords.length / eventRecordsPerPage
  );

  return (
    <div className="px-6 py-10 space-y-10 max-w-6xl mx-auto">
      <AsistenciaStats
        totalEmployees={totalEmployees}
        presentToday={presentToday}
        absentToday={absentToday}
        currentTime={currentTime}
        isDesktop={isDesktop}
        availableHeight={availableHeight}
      />

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <AsistenciaFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedDepartment={selectedDepartment}
          setSelectedDepartment={setSelectedDepartment}
          Departments={Departments}
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
        />

        <TabsContent value="regular">
          <AsistenciaRegularTable
            isLoading={isLoading}
            error={error}
            currentRecords={currentRecords}
            isDesktop={isDesktop}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            formatDateForDisplay={formatDateForDisplay}
            formatTimeForDisplay={formatTimeForDisplay}
          />
        </TabsContent>

        <TabsContent value="events">
          <AsistenciaEventosTable
            selectedEvent={selectedEvent}
            setSelectedEvent={setSelectedEvent}
            availableEvents={availableEvents}
            isLoading={isLoading}
            filteredEventRecords={filteredEventRecords}
            eventCurrentRecords={eventCurrentRecords}
            formatTimeForDisplay={formatTimeForDisplay}
            isDesktop={isDesktop}
            eventCurrentPage={eventCurrentPage}
            setEventCurrentPage={setEventCurrentPage}
            eventTotalPages={eventTotalPages}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
