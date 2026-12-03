import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

public class VacancyHandler implements HttpHandler {

    // MainServer fayli hali yaratilmagan bo'lsa ham xato bermasligi uchun shu yerga qo'shildi
    private static final String DB_URL = "jdbc:mysql://localhost:3306/ishtop_db";
    private static final String DB_USER = "root";
    private static final String DB_PASS = "parolingiz";

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");

        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
            String jsonResponse = getVacanciesFromDatabase();
            byte[] bytes = jsonResponse.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        } else {
            exchange.sendResponseHeaders(405, -1);
        }
    }

    private String getVacanciesFromDatabase() {
        // TUZATILDI: Boshiga "[" belgisi qo'shildi
        StringBuilder json = new StringBuilder("[");
        String sql = "SELECT v.id, v.category, v.title, v.company, v.salary, v.created_at, " +
                     "m.full_name AS manager_name, m.phone_number AS manager_phone " +
                     "FROM vacancies v JOIN managers m ON v.manager_id = m.id";

        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASS);
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            boolean first = true;
            while (rs.next()) {
                if (!first) json.append(",");
                first = false;

                json.append("{")
                    .append("\"id\":").append(rs.getInt("id")).append(",")
                    .append("\"category\":\"").append(escapeJson(rs.getString("category"))).append("\",")
                    .append("\"title\":\"").append(escapeJson(rs.getString("title"))).append("\",")
                    .append("\"company\":\"").append(escapeJson(rs.getString("company"))).append("\",")
                    .append("\"salary\":\"").append(escapeJson(rs.getString("salary"))).append("\",")
                    .append("\"manager_name\":\"").append(escapeJson(rs.getString("manager_name"))).append("\",")
                    .append("\"manager_phone\":\"").append(escapeJson(rs.getString("manager_phone"))).append("\",")
                    .append("\"created_at\":\"").append(escapeJson(rs.getString("created_at"))).append("\"")
                    .append("}");
            }
        } catch (SQLException e) {
            System.out.println("Database xatosi (Vacancies): " + e.getMessage());
        }
        json.append("]");
        return json.toString();
    }

    private String escapeJson(String text) {
        return text == null ? "" : text.replace("\"", "\\\"");
    }
}