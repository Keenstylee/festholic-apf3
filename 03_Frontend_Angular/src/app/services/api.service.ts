import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { Evento, Entrada } from "../models/models";
import { API_BASE_URL } from "./api.config";
@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);
  eventos(fecha = "") {
    return firstValueFrom(
      this.http.get<Evento[]>(
        fecha
          ? API_BASE_URL + "/api/eventos/buscar?fecha=" + encodeURIComponent(fecha)
          : API_BASE_URL + "/api/eventos",
      ),
    );
  }
  evento(id: number) {
    return firstValueFrom(this.http.get<Evento>(API_BASE_URL + "/api/eventos/" + id));
  }
  guardar(evento: Omit<Evento, "id">, id?: number) {
    return firstValueFrom(
      id
        ? this.http.put<Evento>(API_BASE_URL + "/api/eventos/" + id, evento)
        : this.http.post<Evento>(API_BASE_URL + "/api/eventos", evento),
    );
  }
  eliminar(id: number) {
    return firstValueFrom(this.http.delete<void>(API_BASE_URL + "/api/eventos/" + id));
  }
  comprar(usuarioId: number, eventoId: number, cantidad: number) {
    return firstValueFrom(
      this.http.post<Entrada>(API_BASE_URL + "/api/entradas", {
        usuarioId,
        eventoId,
        cantidad,
      }),
    );
  }
  entradas(todas = false) {
    return firstValueFrom(
      this.http.get<Entrada[]>(API_BASE_URL + "/api/entradas" + (todas ? "" : "/mis")),
    );
  }
}
