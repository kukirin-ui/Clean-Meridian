public class Main {
    public static void main(String[] args) {
        int threads = Runtime.getRuntime().availableProcesors();
        System.out.println(threads);
    }
}
